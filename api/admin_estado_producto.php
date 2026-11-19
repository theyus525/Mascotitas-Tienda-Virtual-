<?php

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/admin_guard.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    responder([
        'ok' => false,
        'mensaje' => 'Método no permitido.'
    ], 405);
}

$id = filter_var($_POST['id'] ?? null, FILTER_VALIDATE_INT);
$estado = $_POST['estado'] ?? null;

if (!$id || !in_array((string)$estado, ['0', '1'], true)) {
    responder([
        'ok' => false,
        'mensaje' => 'Los datos enviados no son válidos.'
    ], 422);
}

try {
    $consulta = $pdo->prepare(
        "UPDATE productos SET estado = ? WHERE id = ?"
    );

    $consulta->execute([(int)$estado, $id]);

    if ($consulta->rowCount() === 0) {
        $verificar = $pdo->prepare(
            "SELECT id FROM productos WHERE id = ?"
        );

        $verificar->execute([$id]);

        if (!$verificar->fetch()) {
            responder([
                'ok' => false,
                'mensaje' => 'El producto no existe.'
            ], 404);
        }
    }

    responder([
        'ok' => true,
        'mensaje' => (int)$estado === 1
            ? 'Producto activado correctamente.'
            : 'Producto desactivado correctamente.'
    ]);

} catch (PDOException $e) {
    responder([
        'ok' => false,
        'mensaje' => 'No fue posible cambiar el estado del producto.'
    ], 500);
}
