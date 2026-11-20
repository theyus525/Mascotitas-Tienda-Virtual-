<?php

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/admin_guard.php';

// Solo aceptamos solicitudes POST.
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    responder([
        'ok' => false,
        'mensaje' => 'Método no permitido.'
    ], 405);
}

// Recibir los datos enviados desde JavaScript.
$datos = json_decode(file_get_contents('php://input'), true);

$idPedido = filter_var(
    $datos['id'] ?? null,
    FILTER_VALIDATE_INT
);

$estado = trim($datos['estado'] ?? '');

// Estados permitidos en la base de datos.
$estadosPermitidos = [
    'pendiente',
    'confirmado',
    'preparando',
    'enviado',
    'entregado',
    'cancelado'
];

// Validar el ID.
if (!$idPedido || $idPedido < 1) {
    responder([
        'ok' => false,
        'mensaje' => 'El ID del pedido no es válido.'
    ], 422);
}

// Validar el estado.
if (!in_array($estado, $estadosPermitidos, true)) {
    responder([
        'ok' => false,
        'mensaje' => 'El estado seleccionado no es válido.'
    ], 422);
}

try {
    // Comprobar que el pedido exista.
    $consulta = $pdo->prepare(
        "SELECT id FROM pedidos WHERE id = ? LIMIT 1"
    );
    $consulta->execute([$idPedido]);

    if (!$consulta->fetch()) {
        responder([
            'ok' => false,
            'mensaje' => 'El pedido no existe.'
        ], 404);
    }

    // Actualizar el estado del pedido.
    $actualizar = $pdo->prepare(
        "UPDATE pedidos SET estado = ? WHERE id = ?"
    );

    $actualizar->execute([$estado, $idPedido]);

    responder([
        'ok' => true,
        'mensaje' => 'Estado del pedido actualizado correctamente.',
        'estado' => $estado
    ]);

} catch (PDOException $e) {
    responder([
        'ok' => false,
        'mensaje' => 'No fue posible actualizar el estado del pedido.'
    ], 500);
}
