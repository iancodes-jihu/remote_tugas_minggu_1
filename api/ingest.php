<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendJsonResponse(['error' => 'Metode harus POST.'], 405);
}

try {
    $pdo = createDatabaseConnection();

    $rawBody = file_get_contents('php://input');
    $contentType = $_SERVER['CONTENT_TYPE'] ?? '';
    $payload = strpos($contentType, 'application/json') !== false
        ? json_decode($rawBody ?: '{}', true, 512, JSON_THROW_ON_ERROR)
        : $_POST;

    if (!is_array($payload)) {
        sendJsonResponse(['error' => 'Format data tidak valid.'], 400);
    }

    $configuredKey = getenv('INGEST_KEY');
    if (is_string($configuredKey) && $configuredKey !== '') {
        $providedKey = (string) ($payload['key'] ?? ($_SERVER['HTTP_X_INGEST_KEY'] ?? ''));
        if (!hash_equals($configuredKey, $providedKey)) {
            sendJsonResponse(['error' => 'Kunci autentikasi perangkat tidak valid.'], 401);
        }
    }

    $stationIdentifier = trim((string) ($payload['stationId'] ?? ''));
    $levelCm = filter_var($payload['levelCm'] ?? null, FILTER_VALIDATE_FLOAT);
    $flowMs = filter_var($payload['flowMs'] ?? null, FILTER_VALIDATE_FLOAT);
    $waveM = filter_var($payload['waveM'] ?? null, FILTER_VALIDATE_FLOAT);

    if ($stationIdentifier === '' || $levelCm === false || $flowMs === false || $waveM === false) {
        sendJsonResponse(['error' => 'Parameter stationId, levelCm, flowMs, dan waveM wajib berupa angka valid.'], 422);
    }

    if ($levelCm < 0 || $levelCm > 600 || $flowMs < 0 || $flowMs > 10 || $waveM < 0 || $waveM > 15) {
        sendJsonResponse(['error' => 'Nilai sensor di luar rentang wajar.'], 422);
    }

    $stationStmt = $pdo->prepare(
        'SELECT id, slug, name FROM stations WHERE (slug = :slug OR id = :id) AND is_active = 1 LIMIT 1'
    );
    $stationStmt->execute([
        'slug' => $stationIdentifier,
        'id' => ctype_digit($stationIdentifier) ? (int) $stationIdentifier : 0,
    ]);
    $station = $stationStmt->fetch();

    if (!$station) {
        sendJsonResponse(['error' => 'Stasiun tidak ditemukan atau tidak aktif.'], 404);
    }

    $insertStmt = $pdo->prepare(
        'INSERT INTO sensor_readings (station_id, water_level_cm, flow_mps, wave_height_m)
         VALUES (:station_id, :level_cm, :flow_mps, :wave_m)'
    );
    $insertStmt->execute([
        'station_id' => $station['id'],
        'level_cm' => round($levelCm, 2),
        'flow_mps' => round($flowMs, 3),
        'wave_m' => round($waveM, 2),
    ]);

    sendJsonResponse([
        'ok' => true,
        'reading' => [
            'id' => (int) $pdo->lastInsertId(),
            'stationId' => $station['slug'],
            'stationName' => $station['name'],
            'levelCm' => round($levelCm, 2),
            'flowMs' => round($flowMs, 3),
            'waveM' => round($waveM, 2),
        ],
    ], 201);
} catch (JsonException $error) {
    sendJsonResponse(['error' => 'Payload JSON tidak valid.'], 400);
} catch (Throwable $error) {
    error_log('Floodwatch Ingest API: ' . $error->getMessage());
    sendJsonResponse(['error' => 'Gagal menyimpan data sensor ke database.'], 503);
}
