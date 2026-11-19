<?php

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/admin_guard.php';

// Solo se permite recibir información mediante POST.
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    responder([
        'ok' => false,
        'mensaje' => 'Método no permitido.'
    ], 405);
}

// Recibir y limpiar los datos.
$nombre = trim($_POST['nombre'] ?? '');
$categoriaId = filter_var(
    $_POST['categoria_id'] ?? null,
    FILTER_VALIDATE_INT
);

$descripcion = trim($_POST['descripcion'] ?? '');
$detalles = trim($_POST['detalles'] ?? '');
$precio = $_POST['precio'] ?? '';
$stock = filter_var(
    $_POST['stock'] ?? null,
    FILTER_VALIDATE_INT
);

$mascota = trim($_POST['mascota'] ?? 'otras');
$emoji = trim($_POST['emoji'] ?? '');
$etiqueta = trim($_POST['etiqueta'] ?? '');

// Validar campos obligatorios.
if (
    $nombre === '' ||
    !$categoriaId ||
    !is_numeric($precio) ||
    $stock === false ||
    (float)$precio < 0 ||
    $stock < 0
) {
    responder([
        'ok' => false,
        'mensaje' => 'Revisa los campos obligatorios del producto.'
    ], 422);
}

if (mb_strlen($nombre) > 160) {
    responder([
        'ok' => false,
        'mensaje' => 'El nombre del producto es demasiado largo.'
    ], 422);
}

// Comprobar que la categoría exista y esté activa.
$consultaCategoria = $pdo->prepare(
    "SELECT id FROM categorias
     WHERE id = ? AND estado = 1
     LIMIT 1"
);

$consultaCategoria->execute([$categoriaId]);

if (!$consultaCategoria->fetch()) {
    responder([
        'ok' => false,
        'mensaje' => 'La categoría seleccionada no es válida.'
    ], 422);
}

// Validar el tipo de mascota.
$mascotasPermitidas = [
    'perros',
    'gatos',
    'aves',
    'peces',
    'roedores',
    'otras'
];

if (!in_array($mascota, $mascotasPermitidas, true)) {
    responder([
        'ok' => false,
        'mensaje' => 'El tipo de mascota no es válido.'
    ], 422);
}

// Preparar la imagen. Es opcional.
$nombreImagen = null;
$rutaImagen = null;

if (
    isset($_FILES['imagen']) &&
    $_FILES['imagen']['error'] !== UPLOAD_ERR_NO_FILE
) {
    $archivo = $_FILES['imagen'];

    if ($archivo['error'] !== UPLOAD_ERR_OK) {
        responder([
            'ok' => false,
            'mensaje' => 'No se pudo recibir la imagen.'
        ], 422);
    }

    // Límite de 5 MB.
    if ($archivo['size'] > 5 * 1024 * 1024) {
        responder([
            'ok' => false,
            'mensaje' => 'La imagen no puede superar los 5 MB.'
        ], 422);
    }

    // Comprobar el formato real del archivo.
    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $tipoArchivo = $finfo->file($archivo['tmp_name']);

    $tiposPermitidos = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp'
    ];

    if (!isset($tiposPermitidos[$tipoArchivo])) {
        responder([
            'ok' => false,
            'mensaje' => 'Solo se permiten imágenes JPG, PNG o WEBP.'
        ], 422);
    }

    $directorio = __DIR__ . '/../uploads/productos/';

    if (!is_dir($directorio)) {
        mkdir($directorio, 0755, true);
    }

    if (!is_writable($directorio)) {
        responder([
            'ok' => false,
            'mensaje' => 'No se puede guardar la imagen.'
        ], 500);
    }

    $nombreImagen = bin2hex(random_bytes(16))
        . '.' . $tiposPermitidos[$tipoArchivo];

    $rutaImagen = $directorio . $nombreImagen;

    if (!move_uploaded_file($archivo['tmp_name'], $rutaImagen)) {
        responder([
            'ok' => false,
            'mensaje' => 'No fue posible guardar la imagen.'
        ], 500);
    }
}

// Guardar el producto en MySQL.
try {

    $sql = "INSERT INTO productos (
                categoria_id,
                nombre,
                descripcion,
                detalles,
                precio,
                stock,
                mascota,
                imagen,
                emoji,
                etiqueta,
                estado
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)";

    $consulta = $pdo->prepare($sql);

    $consulta->execute([
        $categoriaId,
        $nombre,
        $descripcion,
        $detalles,
        $precio,
        $stock,
        $mascota,
        $nombreImagen,
        $emoji,
        $etiqueta
    ]);

    responder([
        'ok' => true,
        'mensaje' => 'Producto registrado correctamente.',
        'id' => $pdo->lastInsertId()
    ]);

} catch (PDOException $e) {

    // Si falla el registro, eliminar la imagen que se había subido.
    if ($rutaImagen && file_exists($rutaImagen)) {
        unlink($rutaImagen);
    }

    responder([
        'ok' => false,
        'mensaje' => 'No fue posible registrar el producto.'
    ], 500);
}
