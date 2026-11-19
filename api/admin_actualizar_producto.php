<?php

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/admin_guard.php';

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
    $nuevaRutaImagen = null;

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
            'image/jpeg' => 'jpg',
            'image/png' => 'png',
            'image/webp' => 'webp'
        ];

        if (!isset($formatos[$tipo])) {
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
            . '.' . $formatos[$tipo];

        $nuevaRutaImagen = $directorio . $nombreImagen;

        if (!move_uploaded_file($archivo['tmp_name'], $nuevaRutaImagen)) {
            responder([
                'ok' => false,
                'mensaje' => 'No fue posible guardar la nueva imagen.'
            ], 500);
        }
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

    // Si se reemplazó la imagen, borrar la anterior.
    $imagenAnterior = $productoActual['imagen'];

    if (
        $nuevaRutaImagen &&
        $imagenAnterior &&
        basename($imagenAnterior) === $imagenAnterior
    ) {
        $rutaAnterior = __DIR__ . '/../uploads/productos/' . $imagenAnterior;

        if (is_file($rutaAnterior)) {
            unlink($rutaAnterior);
        }
    }

    responder([
        'ok' => true,
        'mensaje' => 'Producto actualizado correctamente.'
    ]);

} catch (PDOException $e) {

    if (!empty($nuevaRutaImagen) && is_file($nuevaRutaImagen)) {
        unlink($nuevaRutaImagen);
    }

    responder([
        'ok' => false,
        'mensaje' => 'No fue posible actualizar el producto.'
    ], 500);
}
