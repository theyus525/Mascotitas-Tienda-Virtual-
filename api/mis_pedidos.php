
<?php
require_once __DIR__ . '/../config/db.php';

// Solo permitimos consultar pedidos mediante GET.
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    responder(['ok' => false, 'mensaje' => 'Método no permitido.'], 405);
}

// Comprobar que el usuario tenga una sesión iniciada.
$usuario = $_SESSION['usuario'] ?? null;

if (!$usuario) {
    responder(['ok' => false, 'mensaje' => 'Debes iniciar sesión.'], 401);
}

try {
    // Consultar únicamente los pedidos del usuario actual.
    $stmt = $pdo->prepare(
        'SELECT id, usuario_id, nombre_cliente, correo_cliente,
                telefono, tipo_entrega, direccion, barrio,
                distancia_km, metodo_pago, notas, subtotal,
                envio, total, estado, fecha_creacion
         FROM pedidos
         WHERE usuario_id = ?
         ORDER BY fecha_creacion DESC, id DESC'
    );

    $stmt->execute([(int)$usuario['id']]);
    $pedidos = $stmt->fetchAll();

    // Si todavía no tiene compras, devolvemos una lista vacía.
    if (!$pedidos) {
        responder(['ok' => true, 'pedidos' => []]);
    }

    // Obtener los identificadores de los pedidos.
    $ids = array_column($pedidos, 'id');
    $marcadores = implode(',', array_fill(0, count($ids), '?'));

    // Consultar los productos de esos pedidos.
    $detalleStmt = $pdo->prepare(
        "SELECT pedido_id, producto_id, nombre_producto,
                precio_unitario, cantidad, subtotal
         FROM detalle_pedido
         WHERE pedido_id IN ($marcadores)
         ORDER BY id ASC"
    );

    $detalleStmt->execute($ids);
    $detalles = $detalleStmt->fetchAll();

    // Organizar los productos dentro de cada pedido.
    $detallesPorPedido = [];

    foreach ($detalles as $detalle) {
        $idPedido = (int)$detalle['pedido_id'];

        $detallesPorPedido[$idPedido][] = [
            'productId' => (int)$detalle['producto_id'],
            'name' => $detalle['nombre_producto'],
            'unitPrice' => (float)$detalle['precio_unitario'],
            'quantity' => (int)$detalle['cantidad'],
            'subtotal' => (float)$detalle['subtotal']
        ];
    }

    // Preparar los pedidos para JavaScript.
    $resultado = [];

    foreach ($pedidos as $pedido) {
        $id = (int)$pedido['id'];

        $resultado[] = [
            'id' => $id,
            'userId' => (int)$pedido['usuario_id'],
            'customerName' => $pedido['nombre_cliente'],
            'customerEmail' => $pedido['correo_cliente'],
            'phone' => $pedido['telefono'],
            'deliveryType' => $pedido['tipo_entrega'],
            'address' => $pedido['direccion'],
            'neighborhood' => $pedido['barrio'],
            'distance' => $pedido['distancia_km'],
            'payment' => $pedido['metodo_pago'],
            'notes' => $pedido['notas'],
            'subtotal' => (float)$pedido['subtotal'],
            'shipping' => (float)$pedido['envio'],
            'total' => (float)$pedido['total'],
            'status' => $pedido['estado'],
            'createdAt' => str_replace(' ', 'T', $pedido['fecha_creacion']),
            'items' => $detallesPorPedido[$id] ?? []
        ];
    }

    responder([
        'ok' => true,
        'pedidos' => $resultado
    ]);

} catch (Throwable $e) {
    error_log('Error al consultar pedidos: ' . $e->getMessage());

    responder([
        'ok' => false,
        'mensaje' => 'No fue posible consultar tus pedidos.'
    ], 500);
}
