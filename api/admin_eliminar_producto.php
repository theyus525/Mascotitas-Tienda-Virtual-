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

if (!$id || $id < 1) {
    responder([
        'ok' => false,
        'mensaje' => 'El identificador del producto no es válido.'
    ], 422);
}

try {
    $pdo->beginTransaction();

    // Comprobar que el producto existe y obtener su imagen.
    $consulta = $pdo->prepare(
        "SELECT imagen FROM productos WHERE id = ?"
    );
    $consulta->execute([$id]);
    $producto = $consulta->fetch();

    if (!$producto) {
        $pdo->rollBack();

        responder([
            'ok' => false,
            'mensaje' => 'El producto no existe.'
        ], 404);
    }

    // Comprobar si el producto aparece en pedidos anteriores.
    $consultaPedidos = $pdo->prepare(
        "SELECT COUNT(*) FROM detalle_pedido WHERE producto_id = ?"
    );
    $consultaPedidos->execute([$id]);

    if ((int)$consultaPedidos->fetchColumn() > 0) {
        $pdo->rollBack();

        responder([
            'ok' => false,
            'mensaje' => 'Este producto tiene pedidos asociados. No se puede eliminar; puedes desactivarlo.'
        ], 409);
    }

    // Eliminar el producto de la base de datos.
    $eliminar = $pdo->prepare(
        "DELETE FROM productos WHERE id = ?"
    );
    $eliminar->execute([$id]);

    $pdo->commit();

    // Eliminar su imagen del servidor, si tenía una.
    if (!empty($producto['imagen'])) {
        $nombreImagen = basename($producto['imagen']);
        $rutaImagen = __DIR__ . '/../uploads/productos/' . $nombreImagen;

        if (is_file($rutaImagen)) {
            unlink($rutaImagen);
        }
    }

    responder([
        'ok' => true,
        'mensaje' => 'Producto eliminado correctamente.'
    ]);

} catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    responder([
        'ok' => false,
        'mensaje' => 'No fue posible eliminar el producto.'
    ], 500);
}
