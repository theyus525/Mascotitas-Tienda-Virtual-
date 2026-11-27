<?php

use Cloudinary\Cloudinary;

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/admin_guard.php';
require_once __DIR__ . '/../vendor/autoload.php';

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
$urlImagen = null;
$publicIdImagen = null;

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
        'image/jpeg',
        'image/png',
        'image/webp'
    ];

    if (!in_array($tipoArchivo, $tiposPermitidos, true)) {
        responder([
            'ok' => false,
            'mensaje' => 'Solo se permiten imágenes JPG, PNG o WEBP.'
        ], 422);
    }

    // Obtener las credenciales de Cloudinary.
    $cloudName = getenv('CLOUDINARY_CLOUD_NAME');
    $apiKey = getenv('CLOUDINARY_API_KEY');
    $apiSecret = getenv('CLOUDINARY_API_SECRET');

    if (!$cloudName || !$apiKey || !$apiSecret) {
        responder([
            'ok' => false,
            'mensaje' => 'La configuración de almacenamiento de imágenes no está disponible.'
        ], 500);
    }

    // Subir la imagen a Cloudinary.
    try {
        $cloudinaryUrl = 'cloudinary://'
            . rawurlencode($apiKey) . ':'
            . rawurlencode($apiSecret) . '@'
            . $cloudName;

        $cloudinary = new Cloudinary($cloudinaryUrl);

        $resultado = $cloudinary->uploadApi()->upload(
            $archivo['tmp_name'],
            [
                'folder' => 'mascotitas/productos',
                'resource_type' => 'image'
            ]
        );

        $urlImagen = $resultado['secure_url'] ?? null;
        $publicIdImagen = $resultado['public_id'] ?? null;

        if (!$urlImagen || !$publicIdImagen) {
            responder([
                'ok' => false,
                'mensaje' => 'Cloudinary no devolvió los datos de la imagen.'
            ], 500);
        }

    } catch (Throwable $e) {
        error_log('Error Cloudinary: ' . $e->getMessage());

        responder([
            'ok' => false,
            'mensaje' => 'No fue posible subir la imagen al almacenamiento.'
        ], 500);
    }
}

// Guardar el producto en TiDB.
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
        $urlImagen,
        $emoji,
        $etiqueta
    ]);

    responder([
        'ok' => true,
        'mensaje' => 'Producto registrado correctamente.',
        'id' => $pdo->lastInsertId()
    ]);

} catch (PDOException $e) {

    error_log('Error al registrar producto: ' . $e->getMessage());

    // Si falla el registro, eliminar la imagen de Cloudinary.
    if ($publicIdImagen && isset($cloudinary)) {
        try {
            $cloudinary->uploadApi()->destroy($publicIdImagen);
        } catch (Throwable $errorImagen) {
            error_log('No se pudo eliminar la imagen de Cloudinary: ' . $errorImagen->getMessage());
        }
    }

    responder([
        'ok' => false,
        'mensaje' => 'No fue posible registrar el producto.'
    ], 500);
}
