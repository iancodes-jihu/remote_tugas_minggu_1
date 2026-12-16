<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';

function formatMonth(string $date): string
{
    $monthNames = [
        1 => 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
    ];
    $dateParts = explode('-', $date);
    return $monthNames[(int) $dateParts[1]] . ' ' . $dateParts[0];
}

function resolveTrend(array $readings): string
{
    $count = count($readings);
    if ($count < 2) {
        return 'steady';
    }

    $diff = $readings[$count - 1]['levelCm'] - $readings[$count - 2]['levelCm'];
    if ($diff >= 2) {
        return 'up';
    }
    if ($diff <= -2) {
        return 'down';
    }
    return 'steady';
}

function getStationColumns(PDO $pdo): array
{
    $columns = $pdo->query('SHOW COLUMNS FROM stations')->fetchAll();
    return array_column($columns, 'Field');
}

try {
    $pdo = createDatabaseConnection();
    $stationColumns = getStationColumns($pdo);
    $hasCoordinates = in_array('latitude', $stationColumns, true) && in_array('longitude', $stationColumns, true);
    $coordinateSelect = $hasCoordinates
        ? 's.latitude, s.longitude,'
        : 'NULL AS latitude, NULL AS longitude,';

    $stationQuery = $pdo->query(
        "SELECT s.id AS stationId, s.slug AS id, s.name, s.area, s.sensor_code AS sensor,
                s.map_query AS mapQuery, {$coordinateSelect}
                COALESCE(r.water_level_cm, 0) AS levelCm,
                COALESCE(r.flow_mps, 0) AS flowMs,
                COALESCE(r.wave_height_m, 0) AS waveM,
                r.recorded_at AS recordedAt
         FROM stations s
         LEFT JOIN (
             SELECT readings.*
             FROM sensor_readings readings
             INNER JOIN (
                 SELECT station_id, MAX(id) AS latest_id
                 FROM sensor_readings
                 GROUP BY station_id
             ) latest ON latest.latest_id = readings.id
         ) r ON r.station_id = s.id
         WHERE s.is_active = 1
         ORDER BY s.id"
    );

    $historyQuery = $pdo->prepare(
        'SELECT month_start, average_wave_m
         FROM wave_history
         WHERE station_id = :station_id
         ORDER BY month_start'
    );

    $recentReadingsQuery = $pdo->prepare(
        'SELECT id, water_level_cm, flow_mps, wave_height_m, recorded_at
         FROM sensor_readings
         WHERE station_id = :station_id
         ORDER BY id DESC
         LIMIT 24'
    );

    $stations = [];
    foreach ($stationQuery->fetchAll() as $station) {
        $historyQuery->execute(['station_id' => $station['stationId']]);
        $history = array_map(
            static fn (array $record): array => [
                'month' => formatMonth($record['month_start']),
                'waveM' => (float) $record['average_wave_m'],
            ],
            $historyQuery->fetchAll()
        );

        $recentReadingsQuery->execute(['station_id' => $station['stationId']]);
        $recentRows = array_reverse($recentReadingsQuery->fetchAll());
        $readings = array_map(
            static fn (array $row): array => [
                'id' => (int) $row['id'],
                'levelCm' => (float) $row['water_level_cm'],
                'flowMs' => (float) $row['flow_mps'],
                'waveM' => (float) $row['wave_height_m'],
                'recordedAt' => $row['recorded_at'],
            ],
            $recentRows
        );

        $level = (float) $station['levelCm'];
        $stations[] = [
            'id' => $station['id'],
            'name' => $station['name'],
            'area' => $station['area'],
            'sensor' => $station['sensor'],
            'levelCm' => $level,
            'flowMs' => (float) $station['flowMs'],
            'waveM' => (float) $station['waveM'],
            'recordedAt' => $station['recordedAt'],
            'trend' => resolveTrend($readings),
            'status' => $level >= 150 ? 'Siaga' : ($level >= 120 ? 'Waspada' : 'Normal'),
            'mapQuery' => $station['mapQuery'],
            'latitude' => $station['latitude'] !== null ? (float) $station['latitude'] : null,
            'longitude' => $station['longitude'] !== null ? (float) $station['longitude'] : null,
            'readings' => $readings,
            'history' => $history,
        ];
    }

    $logsQuery = $pdo->query(
        'SELECT sr.id, s.slug AS stationId, s.name AS stationName, s.area, s.sensor_code AS sensor,
                sr.water_level_cm AS levelCm, sr.flow_mps AS flowMs, sr.wave_height_m AS waveM,
                sr.recorded_at AS recordedAt
         FROM sensor_readings sr
         INNER JOIN stations s ON s.id = sr.station_id
         WHERE s.is_active = 1
         ORDER BY sr.id DESC
         LIMIT 40'
    );

    $logs = array_map(
        static fn (array $row): array => [
            'id' => (int) $row['id'],
            'stationId' => $row['stationId'],
            'stationName' => $row['stationName'],
            'area' => $row['area'],
            'sensor' => $row['sensor'],
            'levelCm' => (float) $row['levelCm'],
            'flowMs' => (float) $row['flowMs'],
            'waveM' => (float) $row['waveM'],
            'recordedAt' => $row['recordedAt'],
        ],
        $logsQuery->fetchAll()
    );

    sendJsonResponse([
        'stations' => $stations,
        'logs' => $logs,
        'serverTime' => gmdate('Y-m-d\TH:i:s\Z'),
    ]);
} catch (Throwable $error) {
    error_log('Floodwatch API: ' . $error->getMessage());
    sendJsonResponse(['error' => 'Database belum tersedia atau konfigurasi belum benar.'], 503);
}
