<?php

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/admin_guard.php';

// Solo permitir solicitudes POST.
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    responder([
        'ok' => false,
        'mensaje' => 'Método no permitido.'
    ], 405);
}

// Recibir y validar el nombre.
$nombre = trim($_POST['nombre'] ?? '');

if ($nombre === '') {
    responder([
        'ok' => false,
        'mensaje' => 'Escribe el nombre de la categoría.'
    ], 422);
}

if (mb_strlen($nombre) > 100) {
    responder([
        'ok' => false,
        'mensaje' => 'El nombre no puede superar los 100 caracteres.'
    ], 422);
}

// Generar el slug automáticamente.
$slug = iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $nombre);
$slug = strtolower($slug);
$slug = preg_replace('/[^a-z0-9]+/', '-', $slug);
$slug = trim($slug, '-');

if ($slug === '') {
    responder([
        'ok' => false,
        'mensaje' => 'No se pudo generar el identificador de la categoría.'
    ], 422);
}

try {

    // Comprobar que no exista otra categoría con el mismo slug.
    $consulta = $pdo->prepare(
        "SELECT id FROM categorias WHERE slug = ? LIMIT 1"
    );

    $consulta->execute([$slug]);

    if ($consulta->fetch()) {
        responder([
            'ok' => false,
            'mensaje' => 'Ya existe una categoría con ese nombre.'
        ], 409);
    }

    // Registrar la nueva categoría como activa.
    $consulta = $pdo->prepare(
        "INSERT INTO categorias (nombre, slug, estado)
         VALUES (?, ?, 1)"
    );

    $consulta->execute([$nombre, $slug]);

    responder([
        'ok' => true,
        'mensaje' => 'Categoría creada correctamente.',
        'id' => $pdo->lastInsertId()
    ], 201);

} catch (PDOException $e) {

    responder([
        'ok' => false,
        'mensaje' => 'No fue posible guardar la categoría.'
    ], 500);

}
