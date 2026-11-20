<?php

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/admin_guard.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    responder([
        'ok' => false,
        'mensaje' => 'Método no permitido.'
    ], 405);
}

// Recibir los datos.
$id = filter_var($_POST['id'] ?? null, FILTER_VALIDATE_INT);
$estado = filter_var($_POST['estado'] ?? null, FILTER_VALIDATE_INT);

// Validar los datos.
if (!$id || $id < 1 || !in_array($estado, [0, 1], true)) {
    responder([
        'ok' => false,
        'mensaje' => 'Los datos de la categoría no son válidos.'
    ], 422);
}

try {

    // Comprobar que la categoría exista.
    $consulta = $pdo->prepare(
        "SELECT id FROM categorias WHERE id = ? LIMIT 1"
    );

    $consulta->execute([$id]);

    if (!$consulta->fetch()) {
        responder([
            'ok' => false,
            'mensaje' => 'No se encontró la categoría.'
        ], 404);
    }

    // Actualizar el estado.
    $consulta = $pdo->prepare(
        "UPDATE categorias SET estado = ? WHERE id = ?"
    );

    $consulta->execute([$estado, $id]);

    $accion = $estado === 1 ? 'activada' : 'desactivada';

    responder([
        'ok' => true,
        'mensaje' => "Categoría {$accion} correctamente."
    ]);

} catch (PDOException $e) {

    responder([
        'ok' => false,
        'mensaje' => 'No fue posible cambiar el estado de la categoría.'
    ], 500);

}
