-- Jalankan skrip ini di phpMyAdmin InfinityFree untuk database yang sudah terisi sebelumnya.
-- Catatan: jika kolom latitude/longitude sudah ada, lewati baris ALTER TABLE pertama.

ALTER TABLE stations
    ADD COLUMN latitude DECIMAL(9,6) NULL AFTER map_query,
    ADD COLUMN longitude DECIMAL(9,6) NULL AFTER latitude;

ALTER TABLE sensor_readings
    ADD INDEX idx_readings_recorded_at (recorded_at);

UPDATE stations SET latitude = 3.394700, longitude = 117.542500 WHERE slug = 'juata-laut';
UPDATE stations SET latitude = 3.285800, longitude = 117.596400 WHERE slug = 'lingkas-ujung';
UPDATE stations SET latitude = 3.268300, longitude = 117.633100 WHERE slug = 'mamburungan';
