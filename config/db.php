<?php
declare(strict_types=1);

// La sesión se iniciará después de establecer la conexión PDO. PDO extencion orientada a objetos de php

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

// Detectar si estamos trabajando en XAMPP local.
$esLocal = in_array($_SERVER['HTTP_HOST'] ?? '', [
    'localhost',
    '127.0.0.1'
], true);

if ($esLocal) {
    // Base de datos local para pruebas.
    $host = 'localhost';
    $db   = 'mascotitas pet shop';
    $user = 'root';
    $pass = '';
    $puerto = 3306;
    $sslCa = null;
} else {
    // Base de datos remota TiDB Cloud.
    $host = 'gateway01.sa-east-1.prod.aws.tidbcloud.com';
    $db   = 'mascotitas';
    $user = '2UPcZxa5ifn6J3a.root';
    $pass = getenv('TIDB_PASSWORD') ?: '';
    $puerto = 4000;
    $sslCa = __DIR__ . '/../certs/isrgrootx1.pem';
}

try {
    $dsn = "mysql:host={$host};port={$puerto};dbname={$db};charset=utf8mb4";

    $opcionesPDO = [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
];

     // Activar SSL solamente para TiDB Cloud.
    if (!$esLocal) {
        $opcionesPDO[PDO::MYSQL_ATTR_SSL_CA] = $sslCa;
        $opcionesPDO[PDO::MYSQL_ATTR_SSL_VERIFY_SERVER_CERT] = true;
    }

    $pdo = new PDO($dsn, $user, $pass, $opcionesPDO);

    // Configurar sesiones según el entorno.
if (!$esLocal) {
    require_once __DIR__ . '/sesiones.php';

    $sesionHandler = new SesionesTiDB($pdo);
    session_set_save_handler($sesionHandler, true);
}

if (session_status() !== PHP_SESSION_ACTIVE) {
    session_start();
}

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'mensaje' => 'No fue posible conectar con la base de datos.'
    ]);
    exit;
}

function responder(array $data, int $status = 200): never {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function leerJson(): array {
    $raw = file_get_contents('php://input');
    $data = json_decode($raw ?: '[]', true);
    return is_array($data) ? $data : [];
}
