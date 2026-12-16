CREATE TABLE IF NOT EXISTS stations (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    slug VARCHAR(80) NOT NULL,
    name VARCHAR(120) NOT NULL,
    area VARCHAR(160) NOT NULL,
    sensor_code VARCHAR(80) NOT NULL,
    map_query VARCHAR(255) NOT NULL,
    latitude DECIMAL(9,6) NULL,
    longitude DECIMAL(9,6) NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_stations_slug (slug),
    UNIQUE KEY uq_stations_sensor_code (sensor_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sensor_readings (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    station_id BIGINT UNSIGNED NOT NULL,
    water_level_cm DECIMAL(7,2) NOT NULL,
    flow_mps DECIMAL(7,3) NOT NULL,
    wave_height_m DECIMAL(6,2) NOT NULL,
    recorded_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_readings_station_latest (station_id, id),
    KEY idx_readings_recorded_at (recorded_at),
    CONSTRAINT fk_readings_station FOREIGN KEY (station_id) REFERENCES stations (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS wave_history (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    station_id BIGINT UNSIGNED NOT NULL,
    month_start DATE NOT NULL,
    average_wave_m DECIMAL(6,2) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_wave_history_station_month (station_id, month_start),
    CONSTRAINT fk_wave_history_station FOREIGN KEY (station_id) REFERENCES stations (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO stations (id, slug, name, area, sensor_code, map_query, latitude, longitude) VALUES
    (1, 'juata-laut', 'Juata Laut', 'Dermaga Juata Laut', 'water-level-01', 'Dermaga Juata Laut, Tarakan, Kalimantan Utara', 3.394700, 117.542500),
    (2, 'lingkas-ujung', 'Lingkas Ujung', 'Pelabuhan Lingkas Ujung', 'water-level-02', 'Lingkas Ujung, Tarakan, Kalimantan Utara', 3.285800, 117.596400),
    (3, 'mamburungan', 'Mamburungan', 'Stasiun Mamburungan', 'water-level-03', 'Mamburungan, Tarakan, Kalimantan Utara', 3.268300, 117.633100)
ON DUPLICATE KEY UPDATE
    name = VALUES(name),
    area = VALUES(area),
    sensor_code = VALUES(sensor_code),
    map_query = VALUES(map_query),
    latitude = VALUES(latitude),
    longitude = VALUES(longitude),
    is_active = 1;

INSERT INTO sensor_readings (station_id, water_level_cm, flow_mps, wave_height_m, recorded_at) VALUES
    (1, 108, 0.350, 0.6, DATE_SUB(NOW(), INTERVAL 180 MINUTE)),
    (1, 112, 0.380, 0.7, DATE_SUB(NOW(), INTERVAL 150 MINUTE)),
    (1, 117, 0.400, 0.7, DATE_SUB(NOW(), INTERVAL 120 MINUTE)),
    (1, 121, 0.410, 0.8, DATE_SUB(NOW(), INTERVAL 90 MINUTE)),
    (1, 119, 0.390, 0.8, DATE_SUB(NOW(), INTERVAL 60 MINUTE)),
    (1, 122, 0.410, 0.8, DATE_SUB(NOW(), INTERVAL 30 MINUTE)),
    (1, 124, 0.420, 0.8, NOW()),
    (2, 118, 0.480, 0.9, DATE_SUB(NOW(), INTERVAL 180 MINUTE)),
    (2, 122, 0.500, 1.0, DATE_SUB(NOW(), INTERVAL 150 MINUTE)),
    (2, 126, 0.520, 1.0, DATE_SUB(NOW(), INTERVAL 120 MINUTE)),
    (2, 130, 0.550, 1.1, DATE_SUB(NOW(), INTERVAL 90 MINUTE)),
    (2, 133, 0.560, 1.1, DATE_SUB(NOW(), INTERVAL 60 MINUTE)),
    (2, 136, 0.570, 1.2, DATE_SUB(NOW(), INTERVAL 30 MINUTE)),
    (2, 138, 0.580, 1.2, NOW()),
    (3, 88, 0.280, 0.5, DATE_SUB(NOW(), INTERVAL 180 MINUTE)),
    (3, 91, 0.290, 0.5, DATE_SUB(NOW(), INTERVAL 150 MINUTE)),
    (3, 93, 0.300, 0.6, DATE_SUB(NOW(), INTERVAL 120 MINUTE)),
    (3, 95, 0.310, 0.6, DATE_SUB(NOW(), INTERVAL 90 MINUTE)),
    (3, 97, 0.320, 0.6, DATE_SUB(NOW(), INTERVAL 60 MINUTE)),
    (3, 98, 0.310, 0.6, DATE_SUB(NOW(), INTERVAL 30 MINUTE)),
    (3, 96, 0.310, 0.6, NOW());

INSERT INTO wave_history (station_id, month_start, average_wave_m) VALUES
    (1, '2026-05-01', 0.7), (1, '2026-06-01', 0.8), (1, '2026-07-01', 0.6),
    (1, '2026-08-01', 0.9), (1, '2026-09-01', 1.1), (1, '2026-10-01', 0.8),
    (2, '2026-05-01', 0.9), (2, '2026-06-01', 1.0), (2, '2026-07-01', 0.8),
    (2, '2026-08-01', 1.2), (2, '2026-09-01', 1.4), (2, '2026-10-01', 1.2),
    (3, '2026-05-01', 0.5), (3, '2026-06-01', 0.6), (3, '2026-07-01', 0.7),
    (3, '2026-08-01', 0.6), (3, '2026-09-01', 0.8), (3, '2026-10-01', 0.6)
ON DUPLICATE KEY UPDATE average_wave_m = VALUES(average_wave_m);
