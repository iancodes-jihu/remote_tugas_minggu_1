<?php
declare(strict_types=1);

/**
 * Load key=value pairs from .env into process environment without overwriting existing values.
 */
function loadEnvironment(string $path): void
{
    $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    if ($lines === false) {
        throw new RuntimeException('ENV_UNREADABLE');
    }

    foreach ($lines as $index => $line) {
        if ($index === 0) {
            $line = preg_replace('/^\xEF\xBB\xBF/', '', $line) ?? $line;
        }
        $line = trim($line);
        if ($line === '' || strpos($line, '#') === 0) {
            continue;
        }

        [$name, $value] = array_pad(explode('=', $line, 2), 2, '');
        $name = trim($name);
        $value = trim($value);
        if (!preg_match('/^[A-Z_][A-Z0-9_]*$/', $name)) {
            continue;
        }

        if (strlen($value) >= 2 && $value[0] === $value[strlen($value) - 1] && ($value[0] === '"' || $value[0] === "'")) {
            $value = substr($value, 1, -1);
        }

        $_ENV[$name] = $value;
        if (function_exists('putenv')) {
            @putenv($name . '=' . $value);
        }
    }
}

function getEnvValue(string $key): string
{
    if (isset($_ENV[$key]) && is_string($_ENV[$key])) {
        return $_ENV[$key];
    }
    $value = getenv($key);
    return is_string($value) ? $value : '';
}

/**
 * Create a configured PDO connection to MySQL using environment variables from .env.
 */
function createDatabaseConnection(): PDO
{
    $envPath = dirname(__DIR__) . '/.env';
    if (!is_file($envPath) || !is_readable($envPath)) {
        throw new RuntimeException('ENV_MISSING');
    }
    loadEnvironment($envPath);

    $config = [
        'host' => getEnvValue('DB_HOST'),
        'database' => getEnvValue('DB_NAME'),
        'username' => getEnvValue('DB_USER'),
        'password' => getEnvValue('DB_PASSWORD'),
    ];
    if (in_array('', $config, true)) {
        throw new RuntimeException('ENV_INCOMPLETE');
    }

    try {
        return new PDO(
            sprintf(
                'mysql:host=%s;dbname=%s;charset=utf8mb4',
                $config['host'],
                $config['database']
            ),
            $config['username'],
            $config['password'],
            [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
            ]
        );
    } catch (PDOException $error) {
        throw new RuntimeException('DB_CONNECT_FAILED', 0, $error);
    }
}

/**
 * Emit a safe diagnostic message without exposing database credentials.
 */
function describeDatabaseError(Throwable $error): array
{
    $code = $error->getMessage();
    if ($code === 'ENV_MISSING' || $code === 'ENV_UNREADABLE') {
        return [
            'error' => 'File .env belum ada atau tidak dapat dibaca di root htdocs.',
            'code' => $code,
        ];
    }
    if ($code === 'ENV_INCOMPLETE') {
        return [
            'error' => 'Salah satu variabel DB_HOST, DB_NAME, DB_USER, atau DB_PASSWORD di .env masih kosong.',
            'code' => $code,
        ];
    }
    if ($code === 'DB_CONNECT_FAILED') {
        return [
            'error' => 'Gagal terhubung ke MySQL. Periksa DB_HOST, DB_NAME, DB_USER, dan DB_PASSWORD di .env.',
            'code' => $code,
        ];
    }
    if ($error instanceof PDOException && $error->getCode() === '42S02') {
        return [
            'error' => 'Tabel database belum ditemukan. Silakan impor database.sql di phpMyAdmin.',
            'code' => 'TABLE_MISSING',
        ];
    }

    return [
        'error' => 'Database belum tersedia atau konfigurasi belum benar.',
        'code' => 'DB_QUERY_FAILED',
    ];
}

/**
 * Emit a JSON response with proper headers and status code.
 */
function sendJsonResponse(array $payload, int $statusCode = 200): void
{
    http_response_code($statusCode);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($payload, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
}
