<?php
require_once __DIR__ . '/../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    responder(['ok' => false, 'mensaje' => 'Método no permitido.'], 405);
}

// Comprobar que exista una sesión iniciada.
if (empty($_SESSION['usuario']['id'])) {
    responder(['ok' => false, 'mensaje' => 'Debes iniciar sesión.'], 401);
}

$usuarioId = (int) $_SESSION['usuario']['id'];

$nombre = trim((string)($_POST['name'] ?? ''));
$correo = mb_strtolower(trim((string)($_POST['email'] ?? '')));
$telefono = trim((string)($_POST['phone'] ?? ''));
$direccion = trim((string)($_POST['address'] ?? ''));
$barrio = trim((string)($_POST['neighborhood'] ?? ''));

if ($nombre === '' || !filter_var($correo, FILTER_VALIDATE_EMAIL)) {
    responder(['ok' => false, 'mensaje' => 'Revisa el nombre y el correo electrónico.'], 422);
}

try {
    // Comprobar que el correo no pertenezca a otro usuario.
    $stmt = $pdo->prepare(
        'SELECT id FROM usuarios WHERE correo = ? AND id <> ? LIMIT 1'
    );
    $stmt->execute([$correo, $usuarioId]);

    if ($stmt->fetch()) {
        responder(['ok' => false, 'mensaje' => 'Ese correo ya está registrado por otro usuario.'], 409);
    }

    // Recuperar la fotografía actual.
    $stmt = $pdo->prepare('SELECT foto FROM usuarios WHERE id = ? LIMIT 1');
    $stmt->execute([$usuarioId]);
    $actual = $stmt->fetch();

    if (!$actual) {
        responder(['ok' => false, 'mensaje' => 'No se encontró el usuario.'], 404);
    }

    $rutaFoto = $actual['foto'] ?? '';

    // Procesar una fotografía nueva, si se seleccionó.
    if (
        isset($_FILES['photo']) &&
        $_FILES['photo']['error'] !== UPLOAD_ERR_NO_FILE
    ) {
        
        error_log("ARCHIVOS RECIBIDOS: " . print_r($_FILES, true));

        if ($_FILES['photo']['error'] !== UPLOAD_ERR_OK) {
            responder(['ok' => false, 'mensaje' => 'No se pudo recibir la fotografía.'], 400);
        }

        if ($_FILES['photo']['size'] > 5 * 1024 * 1024) {
            responder(['ok' => false, 'mensaje' => 'La fotografía no puede superar los 5 MB.'], 422);
        }

        $informacionImagen = getimagesize($_FILES['photo']['tmp_name']);

        if ($informacionImagen === false) {
            responder(['ok' => false, 'mensaje' => 'El archivo seleccionado no es una imagen válida.'], 422);
        }

        $tiposPermitidos = [
            'image/jpeg' => 'jpg',
            'image/png'  => 'png',
            'image/webp' => 'webp'
        ];

        $mime = $informacionImagen['mime'] ?? '';

        if (!isset($tiposPermitidos[$mime])) {
            responder(['ok' => false, 'mensaje' => 'Solo se permiten imágenes JPG, PNG o WEBP.'], 422);
        }

        $carpeta = __DIR__ . '/../uploads/usuarios/';

        if (!is_dir($carpeta) && !mkdir($carpeta, 0755, true)) {
            responder(['ok' => false, 'mensaje' => 'No se pudo crear la carpeta de fotografías.'], 500);
        }

        $extension = $tiposPermitidos[$mime];
        $nombreArchivo = 'usuario_' . $usuarioId . '_' . bin2hex(random_bytes(8)) . '.' . $extension;

        if (!move_uploaded_file($_FILES['photo']['tmp_name'], $carpeta . $nombreArchivo)) {
            responder(['ok' => false, 'mensaje' => 'No se pudo guardar la fotografía.'], 500);
        }

        $rutaFoto = 'uploads/usuarios/' . $nombreArchivo;
    }

    // Actualizar los datos del usuario.
    $stmt = $pdo->prepare(
        'UPDATE usuarios
         SET nombre = ?, correo = ?, telefono = ?, direccion = ?, barrio = ?, foto = ?
         WHERE id = ?'
    );

    $stmt->execute([
        $nombre,
        $correo,
        $telefono,
        $direccion,
        $barrio,
        $rutaFoto,
        $usuarioId
    ]);

    // Actualizar también los datos guardados en la sesión.
    $_SESSION['usuario'] = [
        'id' => $usuarioId,
        'name' => $nombre,
        'email' => $correo,
        'phone' => $telefono,
        'address' => $direccion,
        'neighborhood' => $barrio,
        'role' => $_SESSION['usuario']['role'] ?? '',
        'photo' => $rutaFoto
    ];

    responder([
        'ok' => true,
        'mensaje' => 'Perfil actualizado correctamente.',
        'usuario' => $_SESSION['usuario']
    ]);

} catch (Throwable $e) {
    responder(['ok' => false, 'mensaje' => 'No fue posible actualizar el perfil.'], 500);
}