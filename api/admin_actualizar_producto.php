<?php

//funcionamiento de cludinary

use Cloudinary\Cloudinary;

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/admin_guard.php';
require_once __DIR__ . '/../vendor/autoload.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    responder([
        'ok' => false,
        'mensaje' => 'Método no permitido.'
    ], 405);
}

// Recibir datos.
$id = filter_var($_POST['id'] ?? null, FILTER_VALIDATE_INT);
$nombre = trim($_POST['nombre'] ?? '');
$categoriaId = filter_var(
    $_POST['categoria_id'] ?? null,
    FILTER_VALIDATE_INT
);
$descripcion = trim($_POST['descripcion'] ?? '');
$detalles = trim($_POST['detalles'] ?? '');
$precio = $_POST['precio'] ?? '';
$stock = filter_var($_POST['stock'] ?? null, FILTER_VALIDATE_INT);
$mascota = trim($_POST['mascota'] ?? 'otras');
$emoji = trim($_POST['emoji'] ?? '');
$etiqueta = trim($_POST['etiqueta'] ?? '');

if (
    !$id ||
    $nombre === '' ||
    !$categoriaId ||
    !is_numeric($precio) ||
    !is_finite((float)$precio) ||
    (float)$precio < 0 ||
    $stock === false ||
    $stock < 0
) {
    responder([
        'ok' => false,
        'mensaje' => 'Revisa los campos obligatorios.'
    ], 422);
}

if (mb_strlen($nombre) > 160) {
    responder([
        'ok' => false,
        'mensaje' => 'El nombre es demasiado largo.'
    ], 422);
}

$mascotasPermitidas = [
    'perros', 'gatos', 'aves', 'peces', 'roedores', 'otras'
];

if (!in_array($mascota, $mascotasPermitidas, true)) {
    responder([
        'ok' => false,
        'mensaje' => 'El tipo de mascota no es válido.'
    ], 422);
}

// Variables para controlar la nueva imagen.
$nuevaUrlImagen = null;
$nuevoPublicId = null;
$cloudinary = null;
$nuevaImagenLocal = null;

try {
    // Buscar el producto actual.
    $consulta = $pdo->prepare(
        "SELECT imagen FROM productos WHERE id = ? LIMIT 1"
    );
    $consulta->execute([$id]);
    $productoActual = $consulta->fetch();

    if (!$productoActual) {
        responder([
            'ok' => false,
            'mensaje' => 'El producto no existe.'
        ], 404);
    }

    // Comprobar categoría.
    $consulta = $pdo->prepare(
        "SELECT id FROM categorias WHERE id = ? AND estado = 1 LIMIT 1"
    );
    $consulta->execute([$categoriaId]);

    if (!$consulta->fetch()) {
        responder([
            'ok' => false,
            'mensaje' => 'La categoría seleccionada no es válida.'
        ], 422);
    }

    // Conservar la imagen actual si no se selecciona otra.
    $nombreImagen = $productoActual['imagen'];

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

        if ($archivo['size'] > 5 * 1024 * 1024) {
            responder([
                'ok' => false,
                'mensaje' => 'La imagen no puede superar los 5 MB.'
            ], 422);
        }

        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $tipo = $finfo->file($archivo['tmp_name']);

        $formatos = [
            'image/jpeg',
            'image/png',
            'image/webp'
        ];

        if (!in_array($tipo, $formatos, true)) {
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

        // Subir la nueva imagen a Cloudinary.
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

        $nuevaUrlImagen = $resultado['secure_url'] ?? null;
        $nuevoPublicId = $resultado['public_id'] ?? null;

        if (!$nuevaUrlImagen || !$nuevoPublicId) {
            responder([
                'ok' => false,
                'mensaje' => 'Cloudinary no devolvió los datos de la imagen.'
            ], 500);
        }

        // Guardar la URL en lugar del nombre local.
        $nombreImagen = $nuevaUrlImagen;
    }

    // Actualizar el producto.
    $sql = "UPDATE productos SET
                categoria_id = ?,
                nombre = ?,
                descripcion = ?,
                detalles = ?,
                precio = ?,
                stock = ?,
                mascota = ?,
                imagen = ?,
                emoji = ?,
                etiqueta = ?
            WHERE id = ?";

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
        $etiqueta,
        $id
    ]);

    // Si la actualización funcionó, intentar retirar la imagen anterior.
    $imagenAnterior = $productoActual['imagen'];

    if ($nuevoPublicId && $imagenAnterior) {

        // Si la imagen anterior era de Cloudinary.
        if (
            str_contains($imagenAnterior, 'res.cloudinary.com/')
        ) {
            try {
                $ruta = parse_url($imagenAnterior, PHP_URL_PATH);
                $partes = explode('/upload/', $ruta, 2);

                if (count($partes) === 2) {
                    $parteArchivo = preg_replace(
                        '/^v[0-9]+\//',
                        '',
                        $partes[1]
                    );

                    $publicIdAnterior = preg_replace(
                        '/\.[^.\/]+$/',
                        '',
                        $parteArchivo
                    );

                    if ($publicIdAnterior !== '') {
                        $cloudinary->uploadApi()->destroy(
                            $publicIdAnterior
                        );
                    }
                }
            } catch (Throwable $errorImagen) {
                error_log(
                    'No se pudo eliminar la imagen anterior: '
                    . $errorImagen->getMessage()
                );
            }
        } else {
            // Si era una imagen antigua guardada localmente.
            if (basename($imagenAnterior) === $imagenAnterior) {
                $rutaAnterior = __DIR__
                    . '/../uploads/productos/'
                    . $imagenAnterior;

                if (is_file($rutaAnterior)) {
                    unlink($rutaAnterior);
                }
            }
        }
    }

    responder([
        'ok' => true,
        'mensaje' => 'Producto actualizado correctamente.'
    ]);

} catch (Throwable $e) {

    error_log(
        'Error al actualizar producto: ' . $e->getMessage()
    );

    // Si falla la actualización, intentar eliminar la imagen nueva.
    if ($nuevoPublicId && $cloudinary) {
        try {
            $cloudinary->uploadApi()->destroy($nuevoPublicId);
        } catch (Throwable $errorImagen) {
            error_log(
                'No se pudo eliminar la nueva imagen: '
                . $errorImagen->getMessage()
            );
        }
    }

    responder([
        'ok' => false,
        'mensaje' => 'No fue posible actualizar el producto.'
    ], 500);
}
