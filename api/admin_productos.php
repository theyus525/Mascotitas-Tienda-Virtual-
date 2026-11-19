<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/admin_guard.php';

// Solo permitir consultas GET por ahora.
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    responder([
        'ok' => false,
        'mensaje' => 'Método no permitido.'
    ], 405);
}

try {
    // Obtener todos los productos, incluidos los desactivados.
    $sql = "SELECT
                p.id,
                p.categoria_id,
                p.nombre,
                p.descripcion,
                p.detalles,
                p.precio,
                p.stock,
                p.mascota,
                p.imagen,
                p.emoji,
                p.etiqueta,
                p.estado,
                p.fecha_creacion,
                c.nombre AS nombre_categoria
            FROM productos p
            INNER JOIN categorias c ON c.id = p.categoria_id
            ORDER BY p.id DESC";

    $productos = $pdo->query($sql)->fetchAll();

    // Obtener las categorías.
    $sqlCategorias = "SELECT id, nombre, slug, estado
                      FROM categorias
                      ORDER BY nombre ASC";

    $categorias = $pdo->query($sqlCategorias)->fetchAll();

    responder([
        'ok' => true,
        'productos' => $productos,
        'categorias' => $categorias
    ]);

} catch (PDOException $e) {
    responder([
        'ok' => false,
        'mensaje' => 'Error al consultar los productos.'
    ], 500);
}
