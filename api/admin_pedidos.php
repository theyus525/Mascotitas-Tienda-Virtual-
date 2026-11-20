<?php

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/admin_guard.php';

// Solo permitir solicitudes GET.
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    responder([
        'ok' => false,
        'mensaje' => 'Método no permitido.'
    ], 405);
}

try {

    // Consultar todos los pedidos.
    $sql = "SELECT
                id,
                usuario_id,
                nombre_cliente,
                correo_cliente,
                telefono,
                tipo_entrega,
                direccion,
                barrio,
                distancia_km,
                metodo_pago,
                notas,
                subtotal,
                envio,
                total,
                estado,
                fecha_creacion
            FROM pedidos
            ORDER BY fecha_creacion DESC, id DESC";

    $stmt = $pdo->query($sql);
    $pedidos = $stmt->fetchAll();

    // Si todavía no hay pedidos.
    if (empty($pedidos)) {
        responder([
            'ok' => true,
            'pedidos' => []
        ]);
    }

    // Obtener los identificadores de los pedidos.
    $idsPedidos = array_column($pedidos, 'id');

    $marcadores = implode(',', array_fill(0, count($idsPedidos), '?'));

    // Consultar los productos de todos los pedidos.
    $sqlDetalles = "SELECT
                        pedido_id,
                        producto_id,
                        nombre_producto,
                        precio_unitario,
                        cantidad,
                        subtotal
                    FROM detalle_pedido
                    WHERE pedido_id IN ($marcadores)
                    ORDER BY id ASC";

    $stmtDetalles = $pdo->prepare($sqlDetalles);
    $stmtDetalles->execute($idsPedidos);

    $detalles = $stmtDetalles->fetchAll();

    // Agrupar los productos por pedido.
    $detallesPorPedido = [];

    foreach ($detalles as $detalle) {

        $idPedido = $detalle['pedido_id'];

        if (!isset($detallesPorPedido[$idPedido])) {
            $detallesPorPedido[$idPedido] = [];
        }

        $detallesPorPedido[$idPedido][] = [
            'productId' => $detalle['producto_id'],
            'name' => $detalle['nombre_producto'],
            'price' => $detalle['precio_unitario'],
            'quantity' => $detalle['cantidad'],
            'subtotal' => $detalle['subtotal']
        ];
    }

    // Preparar la respuesta.
    foreach ($pedidos as &$pedido) {

        $pedido['userId'] = $pedido['usuario_id'];
        $pedido['customerName'] = $pedido['nombre_cliente'];
        $pedido['customerEmail'] = $pedido['correo_cliente'];
        $pedido['deliveryType'] = $pedido['tipo_entrega'];
        $pedido['payment'] = $pedido['metodo_pago'];
        $pedido['createdAt'] = $pedido['fecha_creacion'];

        $pedido['items'] = $detallesPorPedido[$pedido['id']] ?? [];

        unset(
            $pedido['usuario_id'],
            $pedido['nombre_cliente'],
            $pedido['correo_cliente'],
            $pedido['tipo_entrega'],
            $pedido['metodo_pago'],
            $pedido['fecha_creacion']
        );
    }

    unset($pedido);

    responder([
        'ok' => true,
        'pedidos' => $pedidos
    ]);

} catch (Throwable $e) {

    responder([
        'ok' => false,
        'mensaje' => 'No fue posible consultar los pedidos.',
        'error' => $e->getMessage()
    ], 500);
}
