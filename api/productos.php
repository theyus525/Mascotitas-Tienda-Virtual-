<?php
require_once __DIR__ . '/../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    responder(['ok' => false, 'mensaje' => 'Método no permitido.'], 405);
}

$sql = "SELECT p.id, p.nombre, p.descripcion, p.detalles, p.precio, p.stock,
               p.mascota, p.imagen, p.emoji, p.etiqueta, c.slug AS categoria
        FROM productos p
        INNER JOIN categorias c ON c.id = p.categoria_id
        WHERE p.estado = 1 AND c.estado = 1
        ORDER BY p.id ASC";

$rows = $pdo->query($sql)->fetchAll();

// Obtener las categorías activas para el filtro de la tienda.
$sqlCategorias = "SELECT id, nombre, slug
                  FROM categorias
                  WHERE estado = 1
                  ORDER BY nombre ASC";

$categorias = $pdo->query($sqlCategorias)->fetchAll();
$products = array_map(static function (array $p): array {
    return [
        'id' => (int)$p['id'],
        'name' => $p['nombre'],
        'category' => $p['categoria'],
        'pet' => $p['mascota'],
        'price' => (float)$p['precio'],
        'emoji' => $p['emoji'] ?: '🐾',
        'badge' => $p['etiqueta'] ?: '',
        'description' => $p['descripcion'] ?: '',
        'details' => $p['detalles'] ?: '',
        'image' => $p['imagen'] ?: '',
        'stock' => (int)$p['stock']
    ];
}, $rows);

responder([
    'ok' => true,
    'productos' => $products,
    'categorias' => $categorias
]);