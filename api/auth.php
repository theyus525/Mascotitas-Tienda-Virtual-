<?php
require_once __DIR__ . '/../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    responder(['ok' => false, 'mensaje' => 'Método no permitido.'], 405);
}
$data = leerJson();
$accion = (string)($data['accion'] ?? '');

if ($accion === 'registro') {
    $nombre = trim((string)($data['nombre'] ?? ''));
    $correo = mb_strtolower(trim((string)($data['correo'] ?? '')));
    $password = (string)($data['contrasena'] ?? '');
    $telefono = trim((string)($data['telefono'] ?? ''));
    $direccion = trim((string)($data['direccion'] ?? ''));
    $barrio = trim((string)($data['barrio'] ?? ''));
    $foto = null;

    if ($nombre === '' || !filter_var($correo, FILTER_VALIDATE_EMAIL) || strlen($password) < 6) {
        responder(['ok' => false, 'mensaje' => 'Revisa nombre, correo y contraseña (mínimo 6 caracteres).'], 422);
    }
    $stmt = $pdo->prepare('SELECT id FROM usuarios WHERE correo = ? LIMIT 1');
    $stmt->execute([$correo]);
    if ($stmt->fetch()) responder(['ok' => false, 'mensaje' => 'Ya existe una cuenta con ese correo.'], 409);

    $hash = password_hash($password, PASSWORD_DEFAULT);
    $stmt = $pdo->prepare('INSERT INTO usuarios (nombre,correo,contrasena_hash,telefono,direccion,barrio) VALUES (?,?,?,?,?,?)');
    $stmt->execute([$nombre,$correo,$hash,$telefono,$direccion,$barrio]);
    responder(['ok' => true, 'mensaje' => 'Cuenta creada. Ahora inicia sesión.']);
}

if ($accion === 'login') {
    $correo = mb_strtolower(trim((string)($data['correo'] ?? '')));
    $password = (string)($data['contrasena'] ?? '');
    $stmt = $pdo->prepare('SELECT id,nombre,correo,contrasena_hash,telefono,direccion,barrio,rol,foto FROM usuarios WHERE correo = ? AND estado = 1 LIMIT 1');
    $stmt->execute([$correo]);
    $u = $stmt->fetch();
    if (!$u || !password_verify($password, $u['contrasena_hash'])) {
        responder(['ok' => false, 'mensaje' => 'Correo o contraseña incorrectos.'], 401);
    }
    
    session_regenerate_id(true);
    $_SESSION['usuario'] = [
    'id' => (int)$u['id'],
    'name' => $u['nombre'],
    'email' => $u['correo'],
    'phone' => $u['telefono'] ?? '',
    'address' => $u['direccion'] ?? '',
    'neighborhood' => $u['barrio'] ?? '',
    'role' => $u['rol'],
    'photo' => $u['foto'] ?? ''
];
    responder(['ok' => true, 'usuario' => $_SESSION['usuario']]);
}

if ($accion === 'me') {
    responder(['ok' => true, 'usuario' => $_SESSION['usuario'] ?? null]);
}

if ($accion === 'logout') {
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'], $params['secure'], $params['httponly']);
    }
    session_destroy();
    responder(['ok' => true, 'mensaje' => 'Sesión cerrada.']);
}

responder(['ok' => false, 'mensaje' => 'Acción no válida.'], 400);
