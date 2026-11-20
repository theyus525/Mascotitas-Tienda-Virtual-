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
$nombre = trim($_POST['nombre'] ?? '');

if (!$id || $id < 1 || $nombre === '') {
    responder([
        'ok' => false,
        'mensaje' => 'Completa los datos de la categoría.'
    ], 422);
}

if (mb_strlen($nombre) > 100) {
    responder([
        'ok' => false,
        'mensaje' => 'El nombre de la categoría es demasiado largo.'
    ], 422);
}

// Generar el slug a partir del nombre.
$slug = iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $nombre);
$slug = strtolower($slug);
$slug = preg_replace('/[^a-z0-9]+/', '-', $slug);
$slug = trim($slug, '-');

if ($slug === '') {
    responder([
        'ok' => false,
        'mensaje' => 'No se pudo generar un identificador válido.'
    ], 422);
}

try {

    // Comprobar que la categoría exista.
    $consulta = $pdo->prepare(
        "SELECT id FROM categorias WHERE id = ? LIMIT 1"
    );
    $consulta->execute([$id]);

    if (!$consulta->fetch()) {
        responder([
            'ok' => false,
            'mensaje' => 'La categoría no existe.'
        ], 404);
    }

    // Comprobar que el slug no pertenezca a otra categoría.
    $consultaSlug = $pdo->prepare(
        "SELECT id FROM categorias
         WHERE slug = ? AND id <> ?
         LIMIT 1"
    );
    $consultaSlug->execute([$slug, $id]);

    if ($consultaSlug->fetch()) {
        responder([
            'ok' => false,
            'mensaje' => 'Ya existe una categoría con un nombre similar.'
        ], 409);
    }

    // Actualizar la categoría.
    $actualizar = $pdo->prepare(
        "UPDATE categorias
         SET nombre = ?, slug = ?
         WHERE id = ?"
    );

    $actualizar->execute([$nombre, $slug, $id]);

    responder([
        'ok' => true,
        'mensaje' => 'Categoría actualizada correctamente.'
    ]);

} catch (PDOException $e) {

    responder([
        'ok' => false,
        'mensaje' => 'No fue posible actualizar la categoría.'
    ], 500);
}
