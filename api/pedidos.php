<?php
require_once __DIR__ . '/../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    responder(['ok' => false, 'mensaje' => 'Método no permitido.'], 405);
}
$usuario = $_SESSION['usuario'] ?? null;
if (!$usuario) responder(['ok' => false, 'mensaje' => 'Debes iniciar sesión.'], 401);

$data = leerJson();
$items = $data['items'] ?? [];
if (!is_array($items) || count($items) === 0) {
    responder(['ok' => false, 'mensaje' => 'El carrito está vacío.'], 422);
}

$nombre = trim((string)($data['nombre'] ?? $usuario['name']));
$correo = trim((string)($data['correo'] ?? $usuario['email']));
$telefono = trim((string)($data['telefono'] ?? $usuario['phone'] ?? ''));
$tipo = (string)($data['tipo_entrega'] ?? 'domicilio');
if (!in_array($tipo, ['domicilio','recogida'], true)) $tipo = 'domicilio';
$direccion = trim((string)($data['direccion'] ?? ''));
$barrio = trim((string)($data['barrio'] ?? ''));
$distancia = isset($data['distancia_km']) && $data['distancia_km'] !== '' ? (float)$data['distancia_km'] : null;
$pago = trim((string)($data['metodo_pago'] ?? 'contraentrega'));
$notas = trim((string)($data['notas'] ?? ''));

if ($nombre === '' || !filter_var($correo, FILTER_VALIDATE_EMAIL) || $telefono === '') {
    responder(['ok' => false, 'mensaje' => 'Completa los datos de contacto.'], 422);
}
if ($tipo === 'domicilio' && $direccion === '') {
    responder(['ok' => false, 'mensaje' => 'Ingresa la dirección de entrega.'], 422);
}

try {
    $pdo->beginTransaction();
    $subtotal = 0;
    $itemsValidados = [];

    foreach ($items as $item) {
        $productoId = filter_var($item['producto_id'] ?? null, FILTER_VALIDATE_INT);
        $cantidad = filter_var($item['cantidad'] ?? null, FILTER_VALIDATE_INT);
        if (!$productoId || !$cantidad || $cantidad < 1 || $cantidad > 99) {
            throw new RuntimeException('Hay un producto o cantidad no válida.');
        }
        $stmt = $pdo->prepare('SELECT id,nombre,precio,stock FROM productos WHERE id = ? AND estado = 1 FOR UPDATE');
        $stmt->execute([$productoId]);
        $p = $stmt->fetch();
        if (!$p) throw new RuntimeException('Uno de los productos ya no está disponible.');
        if ((int)$p['stock'] < $cantidad) throw new RuntimeException('Stock insuficiente para: ' . $p['nombre']);
        $precio = (float)$p['precio'];
        $linea = $precio * $cantidad;
        $subtotal += $linea;
        $itemsValidados[] = ['id'=>(int)$p['id'],'nombre'=>$p['nombre'],'precio'=>$precio,'cantidad'=>$cantidad,'subtotal'=>$linea];
    }

    // Tarifas según la información actual del HTML. Entre 12 y 20 km queda pendiente de confirmar.
    $envio = 0;
    if ($tipo === 'domicilio') {
        if ($distancia === null || $distancia < 0) {
            throw new RuntimeException('Indica la distancia aproximada para calcular el envío.');
        }
        if ($distancia <= 12) $envio = 10000;
        elseif ($distancia > 20) $envio = 18000;
        else throw new RuntimeException('El envío entre 12 y 20 km debe confirmarse con la tienda.');
    }
    $total = $subtotal + $envio;

    $stmt = $pdo->prepare('INSERT INTO pedidos (usuario_id,nombre_cliente,correo_cliente,telefono,tipo_entrega,direccion,barrio,distancia_km,metodo_pago,notas,subtotal,envio,total) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)');
    $stmt->execute([(int)$usuario['id'],$nombre,$correo,$telefono,$tipo,$direccion,$barrio,$distancia,$pago,$notas,$subtotal,$envio,$total]);
    $pedidoId = (int)$pdo->lastInsertId();

    $insertDetalle = $pdo->prepare('INSERT INTO detalle_pedido (pedido_id,producto_id,nombre_producto,precio_unitario,cantidad,subtotal) VALUES (?,?,?,?,?,?)');
    $updateStock = $pdo->prepare('UPDATE productos SET stock = stock - ? WHERE id = ?');
    foreach ($itemsValidados as $i) {
        $insertDetalle->execute([$pedidoId,$i['id'],$i['nombre'],$i['precio'],$i['cantidad'],$i['subtotal']]);
        $updateStock->execute([$i['cantidad'],$i['id']]);
    }

    $pdo->commit();
    responder([
        'ok' => true, 'mensaje' => 'Pedido registrado.',
        'pedido' => ['id'=>$pedidoId,'usuarioId'=>(int)$usuario['id'],'customerName'=>$nombre,
            'customerEmail'=>$correo,'phone'=>$telefono,'deliveryType'=>$tipo,
            'address'=>$direccion,'neighborhood'=>$barrio,'distance'=>$distancia,
            'payment'=>$pago,'notes'=>$notas,'items'=>array_map(static fn($i)=>[
                'productId'=>$i['id'],'name'=>$i['nombre'],'unitPrice'=>$i['precio'],
                'quantity'=>$i['cantidad'],'subtotal'=>$i['subtotal']
            ],$itemsValidados),'subtotal'=>$subtotal,'shipping'=>$envio,'total'=>$total,
            'status'=>'pendiente','createdAt'=>date(DATE_ATOM)]
    ]);
} catch (Throwable $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    $msg = $e instanceof RuntimeException ? $e->getMessage() : 'No se pudo registrar el pedido.';
    responder(['ok' => false, 'mensaje' => $msg], 422);
}
