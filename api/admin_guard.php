<?php
require_once __DIR__ . '/../config/db.php';

// Verificar que exista una sesión iniciada.
if (empty($_SESSION['usuario']['id'])) {
    responder([
        'ok' => false,
        'mensaje' => 'Debes iniciar sesión.'
    ], 401);
}

// Verificar que el usuario sea administrador.
if (($_SESSION['usuario']['role'] ?? '') !== 'admin') {
    responder([
        'ok' => false,
        'mensaje' => 'No tienes permisos de administrador.'
    ], 403);
}
