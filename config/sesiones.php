
<?php

class SesionesTiDB implements SessionHandlerInterface
{
    private PDO $pdo;

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }

    public function open(string $path, string $name): bool
    {
        return true;
    }

    public function close(): bool
    {
        return true;
    }

    public function read(string $id): string|false
    {
        $stmt = $this->pdo->prepare(
            'SELECT datos FROM sesiones_php WHERE id = ? AND expiracion > ?'
        );
        $stmt->execute([$id, time()]);
        $datos = $stmt->fetchColumn();

        return $datos === false ? '' : $datos;
    }

    public function write(string $id, string $data): bool
    {
        $expiracion = time() + (int)ini_get('session.gc_maxlifetime');

        $stmt = $this->pdo->prepare(
            'INSERT INTO sesiones_php (id, datos, expiracion)
             VALUES (?, ?, ?)
             ON DUPLICATE KEY UPDATE
             datos = VALUES(datos),
             expiracion = VALUES(expiracion)'
        );

        return $stmt->execute([$id, $data, $expiracion]);
    }

    public function destroy(string $id): bool
    {
        $stmt = $this->pdo->prepare(
            'DELETE FROM sesiones_php WHERE id = ?'
        );

        return $stmt->execute([$id]);
    }

    public function gc(int $max_lifetime): int|false
    {
        $stmt = $this->pdo->prepare(
            'DELETE FROM sesiones_php WHERE expiracion < ?'
        );

        $stmt->execute([time()]);

        return $stmt->rowCount();
    }
}
