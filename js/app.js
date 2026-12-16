const FALLBACK_COORDINATES = {
    'juata-laut': { latitude: 3.3947, longitude: 117.5425 },
    'lingkas-ujung': { latitude: 3.2858, longitude: 117.5964 },
    mamburungan: { latitude: 3.2683, longitude: 117.6331 }
};

function buildDefaultReadings(baseLevels, baseFlow, baseWave) {
    const now = Date.now();
    return baseLevels.map((levelCm, index) => {
        const offsetMinutes = (baseLevels.length - 1 - index) * 30;
        return {
            id: index + 1,
            levelCm,
            flowMs: Number((baseFlow + (index - 3) * 0.015).toFixed(2)),
            waveM: Number(Math.max(0.2, baseWave + (index - 4) * 0.05).toFixed(1)),
            recordedAt: new Date(now - offsetMinutes * 60 * 1000).toISOString()
        };
    });
}

function createDefaultStations() {
    return [
        {
            id: 'juata-laut',
            name: 'Juata Laut',
            area: 'Dermaga Juata Laut',
            sensor: 'water-level-01',
            levelCm: 124,
            flowMs: 0.42,
            waveM: 0.8,
            trend: 'up',
            recordedAt: new Date().toISOString(),
            mapQuery: 'Dermaga Juata Laut, Tarakan, Kalimantan Utara',
            ...FALLBACK_COORDINATES['juata-laut'],
            readings: buildDefaultReadings([108, 112, 117, 121, 119, 122, 124], 0.42, 0.8),
            history: [
                { month: 'Mei 2026', waveM: 0.7 },
                { month: 'Juni 2026', waveM: 0.8 },
                { month: 'Juli 2026', waveM: 0.6 },
                { month: 'Agustus 2026', waveM: 0.9 },
                { month: 'September 2026', waveM: 1.1 },
                { month: 'Oktober 2026', waveM: 0.8 }
            ]
        },
        {
            id: 'lingkas-ujung',
            name: 'Lingkas Ujung',
            area: 'Pelabuhan Lingkas Ujung',
            sensor: 'water-level-02',
            levelCm: 138,
            flowMs: 0.58,
            waveM: 1.2,
            trend: 'up',
            recordedAt: new Date().toISOString(),
            mapQuery: 'Lingkas Ujung, Tarakan, Kalimantan Utara',
            ...FALLBACK_COORDINATES['lingkas-ujung'],
            readings: buildDefaultReadings([118, 122, 126, 130, 133, 136, 138], 0.58, 1.2),
            history: [
                { month: 'Mei 2026', waveM: 0.9 },
                { month: 'Juni 2026', waveM: 1.0 },
                { month: 'Juli 2026', waveM: 0.8 },
                { month: 'Agustus 2026', waveM: 1.2 },
                { month: 'September 2026', waveM: 1.4 },
                { month: 'Oktober 2026', waveM: 1.2 }
            ]
        },
        {
            id: 'mamburungan',
            name: 'Mamburungan',
            area: 'Stasiun Mamburungan',
            sensor: 'water-level-03',
            levelCm: 96,
            flowMs: 0.31,
            waveM: 0.6,
            trend: 'down',
            recordedAt: new Date().toISOString(),
            mapQuery: 'Mamburungan, Tarakan, Kalimantan Utara',
            ...FALLBACK_COORDINATES.mamburungan,
            readings: buildDefaultReadings([88, 91, 93, 95, 97, 98, 96], 0.31, 0.6),
            history: [
                { month: 'Mei 2026', waveM: 0.5 },
                { month: 'Juni 2026', waveM: 0.6 },
                { month: 'Juli 2026', waveM: 0.7 },
                { month: 'Agustus 2026', waveM: 0.6 },
                { month: 'September 2026', waveM: 0.8 },
                { month: 'Oktober 2026', waveM: 0.6 }
            ]
        }
    ];
}

let stations = createDefaultStations();
let activityLogs = [];
let databaseConnected = false;
let activeThreshold = 150;
let selectedStationId = '';
let coastalMap = null;
let coastalLayerGroup = null;
let pendingPopupStationId = null;
const viewIds = ['overview', 'stations', 'waves', 'logs'];

const systemMode = document.getElementById('system-mode');
const stationCount = document.getElementById('station-count');
const connectionLabel = document.getElementById('connection-label');
const modeBadge = document.getElementById('mode-badge');
const sidebarModeTitle = document.getElementById('sidebar-mode-title');
const sidebarModeSubtitle = document.getElementById('sidebar-mode-subtitle');
const overviewDataBadge = document.getElementById('overview-data-badge');
const stationsTotalBadge = document.getElementById('stations-total-badge');
const logLiveBadge = document.getElementById('log-live-badge');
const refreshDataBtn = document.getElementById('refresh-data-btn');
const timestamp = document.getElementById('live-timestamp');

const stationGrid = document.getElementById('station-grid');
const overviewStationList = document.getElementById('overview-station-list');
const detailPanel = document.getElementById('station-detail');
const overviewStationSelect = document.getElementById('overview-station-select');
const overviewChartPeriod = document.getElementById('overview-chart-period');
const overviewChartFootnote = document.getElementById('overview-chart-footnote');
const legendCautionLabel = document.getElementById('legend-caution-label');
const legendCriticalLabel = document.getElementById('legend-critical-label');
const waterChartWrap = document.getElementById('water-chart-wrap');

const waveStationSelect = document.getElementById('wave-station-select');
const waveHistoryBody = document.getElementById('wave-history-body');
const waveChart = document.getElementById('wave-chart');
const historyStationName = document.getElementById('history-station-name');

const activityLogBody = document.getElementById('activity-log-body');
const logStationFilter = document.getElementById('log-station-filter');
const logStatusFilter = document.getElementById('log-status-filter');
const exportLogsCsvBtn = document.getElementById('export-logs-csv');

const thresholdForm = document.getElementById('threshold-form');
const thresholdInput = document.getElementById('threshold-input');
const thresholdFeedback = document.getElementById('threshold-feedback');

const highestWaterLevel = document.getElementById('highest-water-level');
const highestWaterNote = document.getElementById('highest-water-note');
const highestWaterTrend = document.getElementById('highest-water-trend');
const waterLevelMeter = document.getElementById('water-level-meter');
const avgFlowRate = document.getElementById('avg-flow-rate');
const avgFlowNote = document.getElementById('avg-flow-note');
const maxWaveHeight = document.getElementById('max-wave-height');
const maxWaveNote = document.getElementById('max-wave-note');
const waveSparklinePath = document.getElementById('wave-sparkline-path');
const riskStatus = document.getElementById('risk-status');
const riskMetricIcon = document.getElementById('risk-metric-icon');
const riskStatusLabel = document.getElementById('risk-status-label');
const riskStatusNote = document.getElementById('risk-status-note');
const riskScale = document.getElementById('risk-scale');

const coastalMapElement = document.getElementById('coastal-map');
const coastalMapNote = document.getElementById('coastal-map-note');
const ingestForm = document.getElementById('ingest-form');
const ingestStationSelect = document.getElementById('ingest-station');
const ingestLevelInput = document.getElementById('ingest-level');
const ingestFlowInput = document.getElementById('ingest-flow');
const ingestWaveInput = document.getElementById('ingest-wave');
const ingestSubmitBtn = document.getElementById('ingest-submit-btn');
const ingestFeedback = document.getElementById('ingest-feedback');

function createElement(tagName, className, text) {
    const element = document.createElement(tagName);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
}

function makeSvgElement(tagName, attributes = {}, text) {
    const element = document.createElementNS('http://www.w3.org/2000/svg', tagName);
    Object.entries(attributes).forEach(([name, value]) => element.setAttribute(name, String(value)));
    if (text !== undefined) element.textContent = text;
    return element;
}

function readPreference(key, fallback) {
    const storedValue = localStorage.getItem(key);
    return storedValue ?? fallback;
}

function parseServerTimestamp(value) {
    if (!value) return null;
    const normalized = String(value).includes('T') ? String(value) : String(value).replace(' ', 'T');
    const parsed = new Date(normalized);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatWitaTime(value, withSeconds = true) {
    const date = parseServerTimestamp(value) ?? new Date();
    return new Intl.DateTimeFormat('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        ...(withSeconds ? { second: '2-digit' } : {}),
        timeZone: 'Asia/Makassar'
    }).format(date);
}

function formatWitaDateTime(value) {
    const date = parseServerTimestamp(value);
    if (!date) return 'Baru saja';
    return `${new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Asia/Makassar'
    }).format(date)} WITA`;
}

function evaluateLevelStatus(levelCm, threshold = activeThreshold) {
    if (levelCm >= threshold) {
        return { label: 'Siaga', badgeClass: 'status-alert', riskClass: 'risk-alert', color: '#bd3f3f', notice: 'Muka air melampaui batas siaga' };
    }
    if (levelCm >= threshold * 0.8) {
        return { label: 'Waspada', badgeClass: 'status-caution', riskClass: 'risk-caution', color: '#a85b00', notice: 'Muka air mendekati batas siaga' };
    }
    return { label: 'Normal', badgeClass: 'status-ok', riskClass: '', color: '#26734d', notice: 'Pembacaan muka air dalam batas aman' };
}

function resolveTrendMeta(trend) {
    if (trend === 'up') return { label: '↑ Naik', className: 'trend-up' };
    if (trend === 'down') return { label: '↓ Surut', className: 'trend-down' };
    return { label: '→ Stabil', className: 'trend-steady' };
}

function getStation(stationId) {
    return stations.find((station) => station.id === stationId) ?? stations[0];
}

function normalizeStations(rawStations) {
    return rawStations.map((station) => {
        const fallbackCoords = FALLBACK_COORDINATES[station.id] ?? { latitude: 3.315, longitude: 117.59 };
        const readings = Array.isArray(station.readings) && station.readings.length > 0
            ? station.readings.map((item) => ({
                id: Number(item.id ?? 0),
                levelCm: Number(item.levelCm ?? 0),
                flowMs: Number(item.flowMs ?? 0),
                waveM: Number(item.waveM ?? 0),
                recordedAt: item.recordedAt ?? station.recordedAt ?? new Date().toISOString()
            }))
            : [{
                id: 1,
                levelCm: Number(station.levelCm ?? 0),
                flowMs: Number(station.flowMs ?? 0),
                waveM: Number(station.waveM ?? 0),
                recordedAt: station.recordedAt ?? new Date().toISOString()
            }];

        return {
            ...station,
            levelCm: Number(station.levelCm ?? 0),
            flowMs: Number(station.flowMs ?? 0),
            waveM: Number(station.waveM ?? 0),
            latitude: station.latitude !== null && station.latitude !== undefined ? Number(station.latitude) : fallbackCoords.latitude,
            longitude: station.longitude !== null && station.longitude !== undefined ? Number(station.longitude) : fallbackCoords.longitude,
            trend: station.trend ?? 'steady',
            recordedAt: station.recordedAt ?? readings[readings.length - 1]?.recordedAt ?? new Date().toISOString(),
            readings,
            history: Array.isArray(station.history) ? station.history : []
        };
    });
}

function buildFallbackLogs() {
    const generated = [];
    stations.forEach((station) => {
        station.readings.slice(-6).forEach((reading, idx) => {
            generated.push({
                id: `${station.id}-${idx}`,
                stationId: station.id,
                stationName: station.name,
                area: station.area,
                sensor: station.sensor,
                levelCm: reading.levelCm,
                flowMs: reading.flowMs,
                waveM: reading.waveM,
                recordedAt: reading.recordedAt
            });
        });
    });
    return generated.sort((a, b) => {
        const timeA = parseServerTimestamp(a.recordedAt)?.getTime() ?? 0;
        const timeB = parseServerTimestamp(b.recordedAt)?.getTime() ?? 0;
        return timeB - timeA;
    });
}

function updateConnectionIndicators() {
    systemMode.textContent = databaseConnected ? 'Data database' : 'Simulasi aktif';
    stationCount.textContent = databaseConnected ? `${stations.length} stasiun aktif` : `${stations.length} stasiun contoh`;
    connectionLabel.lastChild.textContent = databaseConnected ? ' MySQL terhubung' : ' Data lokal';
    stationsTotalBadge.textContent = `${stations.length} stasiun terdaftar`;

    modeBadge.classList.toggle('is-live', databaseConnected);
    modeBadge.lastChild.textContent = databaseConnected ? ' LIVE DB' : ' SIMULASI';
    sidebarModeTitle.textContent = databaseConnected ? 'Database aktif' : 'Simulasi berjalan';
    sidebarModeSubtitle.textContent = databaseConnected ? 'Auto-refresh 30 dtk' : 'Mode offline lokal';
    overviewDataBadge.lastChild.textContent = databaseConnected ? ' Telemetri MySQL langsung' : ' Data simulasi lokal';
    logLiveBadge.lastChild.textContent = databaseConnected ? ' Live log · MySQL' : ' Live log · simulasi';
}

function setView(viewId, { focusPanel = false } = {}) {
    const view = viewIds.includes(viewId) ? viewId : 'overview';

    document.querySelectorAll('[data-view]').forEach((tab) => {
        const isSelected = tab.dataset.view === view;
        tab.classList.toggle('is-active', isSelected);
        tab.setAttribute('aria-selected', String(isSelected));
        tab.tabIndex = isSelected ? 0 : -1;
    });

    viewIds.forEach((id) => {
        const panel = document.getElementById(`view-${id}`);
        const isVisible = id === view;
        panel.hidden = !isVisible;
        panel.classList.toggle('is-visible', isVisible);
    });

    localStorage.setItem('floodwatch-active-view', view);
    if (view === 'stations' && coastalMap) {
        window.setTimeout(() => coastalMap.invalidateSize(), 60);
    }
    if (focusPanel) document.getElementById(`view-${view}`).focus();
}

function updateTimestamp() {
    const now = new Date();
    timestamp.dateTime = now.toISOString();
    timestamp.textContent = `${new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'medium',
        timeZone: 'Asia/Makassar'
    }).format(now)} WITA`;
}

function renderOverviewMetrics() {
    const highestStation = stations.reduce((highest, station) => (
        station.levelCm > highest.levelCm ? station : highest
    ), stations[0]);

    const level = highestStation.levelCm;
    const status = evaluateLevelStatus(level, activeThreshold);
    const trendMeta = resolveTrendMeta(highestStation.trend);

    highestWaterLevel.textContent = String(Math.round(level));
    highestWaterNote.textContent = `${highestStation.name} · batas siaga ${activeThreshold} cm`;
    highestWaterTrend.textContent = trendMeta.label;
    highestWaterTrend.className = `trend-pill ${trendMeta.className}`;

    waterLevelMeter.setAttribute('aria-valuenow', String(level));
    waterLevelMeter.setAttribute('aria-valuemax', String(activeThreshold));
    waterLevelMeter.setAttribute('aria-valuetext', `${level} cm, ${status.label}; batas ${activeThreshold} cm`);
    waterLevelMeter.firstElementChild.style.width = `${Math.min(100, (level / activeThreshold) * 100)}%`;
    waterLevelMeter.classList.toggle('is-caution', status.label === 'Waspada');
    waterLevelMeter.classList.toggle('is-alert', status.label === 'Siaga');

    riskStatus.classList.remove('risk-caution', 'risk-alert');
    if (status.riskClass) riskStatus.classList.add(status.riskClass);
    riskMetricIcon.className = `metric-icon ${status.label === 'Siaga' ? 'red-icon' : status.label === 'Waspada' ? 'amber-icon' : 'green-icon'}`;
    riskMetricIcon.textContent = status.label === 'Normal' ? '✓' : '!';
    riskStatusLabel.textContent = status.label;
    riskStatusNote.textContent = `${highestStation.name} · ${status.notice.toLowerCase()}`;
    riskScale.classList.toggle('is-normal', status.label === 'Normal');
    riskScale.classList.toggle('is-caution', status.label === 'Waspada');
    riskScale.classList.toggle('is-alert', status.label === 'Siaga');

    const avgFlow = stations.reduce((sum, station) => sum + station.flowMs, 0) / stations.length;
    const flowCategory = avgFlow >= 0.7 ? 'deras' : avgFlow >= 0.45 ? 'sedang' : 'stabil';
    avgFlowRate.textContent = avgFlow.toFixed(2);
    avgFlowNote.replaceChildren(
        document.createTextNode('Arus '),
        createElement('strong', 'text-cyan', flowCategory),
        document.createTextNode(` · rata-rata ${stations.length} stasiun`)
    );

    const waveStation = stations.reduce((highest, station) => (
        station.waveM > highest.waveM ? station : highest
    ), stations[0]);
    const waveCategory = waveStation.waveM >= 1.5 ? 'tinggi' : waveStation.waveM >= 1.0 ? 'sedang' : 'rendah';
    maxWaveHeight.textContent = waveStation.waveM.toFixed(1);
    maxWaveNote.replaceChildren(
        document.createTextNode('Kategori '),
        createElement('strong', '', waveCategory),
        document.createTextNode(` · ${waveStation.name}`)
    );

    const waveSeries = waveStation.readings.slice(-8);
    if (waveSeries.length >= 2) {
        const maxSpark = Math.max(1.5, ...waveSeries.map((r) => r.waveM));
        const points = waveSeries.map((reading, index) => {
            const x = (index / (waveSeries.length - 1)) * 220;
            const y = 30 - (reading.waveM / maxSpark) * 22;
            return `${x.toFixed(1)} ${y.toFixed(1)}`;
        });
        waveSparklinePath.setAttribute('d', `M${points.join(' L')}`);
    }
}

function renderWaterTrendChart(station) {
    const readings = station.readings && station.readings.length > 0
        ? station.readings
        : [{ levelCm: station.levelCm, recordedAt: station.recordedAt }];

    const criticalThreshold = Math.round(activeThreshold * 1.25);
    const maxData = Math.max(criticalThreshold, activeThreshold, ...readings.map((r) => r.levelCm));
    const maxY = Math.max(200, Math.ceil((maxData + 20) / 50) * 50);

    const width = 900;
    const height = 240;
    const pad = { top: 22, right: 20, bottom: 32, left: 48 };
    const plotWidth = width - pad.left - pad.right;
    const plotHeight = height - pad.top - pad.bottom;

    const toY = (value) => pad.top + plotHeight - (Math.min(maxY, Math.max(0, value)) / maxY) * plotHeight;
    const toX = (index) => (readings.length === 1
        ? pad.left + plotWidth / 2
        : pad.left + (index / (readings.length - 1)) * plotWidth);

    const svg = makeSvgElement('svg', {
        class: 'water-chart',
        viewBox: `0 0 ${width} ${height}`,
        role: 'img',
        'aria-label': `Grafik tren muka air untuk ${station.name}`,
        preserveAspectRatio: 'none'
    });

    svg.append(
        makeSvgElement('title', {}, `Tren muka air — ${station.name}`),
        makeSvgElement('desc', {}, `Menampilkan ${readings.length} pembacaan terakhir terhadap batas siaga ${activeThreshold} cm.`)
    );

    const defs = makeSvgElement('defs');
    const gradient = makeSvgElement('linearGradient', { id: 'water-fill', x1: 0, x2: 0, y1: 0, y2: 1 });
    gradient.append(
        makeSvgElement('stop', { offset: '0%', 'stop-color': '#06b6d4', 'stop-opacity': '0.22' }),
        makeSvgElement('stop', { offset: '100%', 'stop-color': '#06b6d4', 'stop-opacity': '0' })
    );
    defs.append(gradient);
    svg.append(defs);

    const gridSteps = 4;
    for (let step = 0; step <= gridSteps; step += 1) {
        const value = Math.round((maxY * step) / gridSteps);
        const y = toY(value);
        svg.append(
            makeSvgElement('line', { class: 'grid-line', x1: pad.left, y1: y, x2: width - pad.right, y2: y }),
            makeSvgElement('text', { class: 'axis-label', x: pad.left - 8, y: y + 4, 'text-anchor': 'end' }, String(value))
        );
    }

    const cautionY = toY(activeThreshold);
    const criticalY = toY(criticalThreshold);
    svg.append(
        makeSvgElement('line', { class: 'threshold critical-threshold', x1: pad.left, y1: criticalY, x2: width - pad.right, y2: criticalY }),
        makeSvgElement('line', { class: 'threshold caution-threshold', x1: pad.left, y1: cautionY, x2: width - pad.right, y2: cautionY })
    );

    const coords = readings.map((reading, index) => ({
        x: toX(index),
        y: toY(reading.levelCm),
        reading
    }));

    const lineCommands = coords.map((pt, idx) => `${idx === 0 ? 'M' : 'L'}${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`).join(' ');
    const baselineY = (pad.top + plotHeight).toFixed(1);
    const areaCommands = `${lineCommands} L${coords[coords.length - 1].x.toFixed(1)} ${baselineY} L${coords[0].x.toFixed(1)} ${baselineY} Z`;

    svg.append(
        makeSvgElement('path', { class: 'chart-area', d: areaCommands }),
        makeSvgElement('path', { class: 'chart-line', d: lineCommands })
    );

    coords.forEach((pt, idx) => {
        const isLast = idx === coords.length - 1;
        const circle = makeSvgElement('circle', {
            class: isLast ? 'chart-point-dot is-latest' : 'chart-point-dot',
            cx: pt.x.toFixed(1),
            cy: pt.y.toFixed(1),
            r: isLast ? 5 : 3.5
        });
        circle.append(makeSvgElement('title', {}, `${formatWitaTime(pt.reading.recordedAt, false)} WITA: ${pt.reading.levelCm} cm`));
        svg.append(circle);
    });

    const maxLabels = Math.min(7, coords.length);
    const labelStride = Math.max(1, Math.floor((coords.length - 1) / Math.max(1, maxLabels - 1)));
    coords.forEach((pt, idx) => {
        const isLast = idx === coords.length - 1;
        if (idx % labelStride === 0 || isLast) {
            const label = isLast ? 'Terbaru' : formatWitaTime(pt.reading.recordedAt, false);
            svg.append(makeSvgElement('text', {
                class: 'axis-label axis-time',
                x: isLast ? Math.min(width - 28, pt.x).toFixed(1) : pt.x.toFixed(1),
                y: height - 8
            }, label));
        }
    });

    waterChartWrap.replaceChildren(svg);
    overviewChartPeriod.textContent = `${readings.length} pembacaan · ${station.name}`;
    legendCautionLabel.textContent = `Batas siaga ${activeThreshold} cm`;
    legendCriticalLabel.textContent = `Batas kritis ${criticalThreshold} cm`;
    overviewChartFootnote.lastChild.textContent = ` Pembaruan terakhir: ${formatWitaDateTime(station.recordedAt)}`;
}

function renderOverviewStations() {
    const cards = stations.map((station) => {
        const status = evaluateLevelStatus(station.levelCm, activeThreshold);
        const trendMeta = resolveTrendMeta(station.trend);
        const card = createElement('article', 'overview-station-card');
        const title = createElement('strong', '', station.name);
        const badge = createElement('span', `event-status ${status.badgeClass}`, status.label);
        const reading = createElement('span', 'overview-station-reading', `${Math.round(station.levelCm)} cm`);
        const button = createElement('button', 'text-button', 'Buka detail →');
        button.type = 'button';
        button.dataset.stationId = station.id;
        button.dataset.openStation = 'true';
        const meta = createElement('span', 'overview-station-meta', `${trendMeta.label} · Update ${formatWitaTime(station.recordedAt, false)} WITA`);
        card.append(title, badge, reading, button, meta);
        return card;
    });
    overviewStationList.replaceChildren(...cards);
}

function renderStationCards(currentStationId) {
    const cards = stations.map((station) => {
        const status = evaluateLevelStatus(station.levelCm, activeThreshold);
        const trendMeta = resolveTrendMeta(station.trend);
        const card = createElement('button', `station-card${station.id === currentStationId ? ' is-selected' : ''}`);
        card.type = 'button';
        card.dataset.stationId = station.id;
        card.setAttribute('aria-pressed', String(station.id === currentStationId));

        const header = createElement('span', 'station-card-header');
        const name = createElement('strong', 'station-card-name', station.name);
        const badge = createElement('span', `station-badge ${status.badgeClass}`, status.label);
        header.append(name, badge);

        const area = createElement('span', 'station-card-area', `${station.area} · ${trendMeta.label}`);
        const readings = createElement('span', 'station-card-readings');
        const level = createElement('span', 'station-reading');
        level.append(createElement('span', '', 'Muka air'), createElement('strong', '', `${Math.round(station.levelCm)} cm`));
        const flow = createElement('span', 'station-reading');
        flow.append(createElement('span', '', 'Aliran'), createElement('strong', '', `${station.flowMs.toFixed(2)} m/s`));
        const wave = createElement('span', 'station-reading');
        wave.append(createElement('span', '', 'Gelombang'), createElement('strong', '', `${station.waveM.toFixed(1)} m`));
        readings.append(level, flow, wave);

        const action = createElement('span', 'station-card-action', 'Lihat detail & lokasi →');
        card.append(header, area, readings, action);
        return card;
    });

    stationGrid.replaceChildren(...cards);
}

function renderStationDetail(station) {
    const status = evaluateLevelStatus(station.levelCm, activeThreshold);
    const trendMeta = resolveTrendMeta(station.trend);
    const heading = createElement('div', 'section-heading');
    const headingText = createElement('div');
    const title = createElement('h2', '', station.area);
    title.id = 'station-detail-title';
    headingText.append(createElement('p', 'layer-label', 'DETAIL STASIUN'), title);
    heading.append(headingText, createElement('span', `station-badge ${status.badgeClass}`, status.label));

    const content = createElement('div', 'detail-grid');
    const readings = createElement('div', 'detail-readings');
    readings.append(createElement('p', 'detail-intro', 'Lokasi sensor dan ringkasan pembacaan terbaru.'));

    const definitionList = createElement('dl', 'reading-list');
    [
        ['ID sensor', station.sensor],
        ['Ketinggian air', `${Math.round(station.levelCm)} cm (${trendMeta.label})`],
        ['Kecepatan aliran', `${station.flowMs.toFixed(2)} m/s`],
        ['Tinggi gelombang', `${station.waveM.toFixed(1)} m`],
        ['Pembaruan terakhir', formatWitaDateTime(station.recordedAt)]
    ].forEach(([label, value]) => {
        const row = createElement('div', 'reading-list-row');
        row.append(createElement('dt', '', label), createElement('dd', '', value));
        definitionList.append(row);
    });
    readings.append(definitionList);

    const mapSection = createElement('div', 'map-section');
    const mapHeading = createElement('div', 'map-heading');
    mapHeading.append(createElement('h3', '', 'Lokasi stasiun'), createElement('span', 'map-caption', 'Google Maps'));
    const mapFrame = document.createElement('iframe');
    mapFrame.className = 'station-map';
    mapFrame.title = `Peta lokasi ${station.area}`;
    mapFrame.loading = 'lazy';
    mapFrame.referrerPolicy = 'strict-origin-when-cross-origin';
    mapFrame.src = `https://maps.google.com/maps?q=${encodeURIComponent(`${station.mapQuery}, Indonesia`)}&output=embed`;
    const mapLink = createElement('a', 'map-link', 'Buka lokasi di Google Maps ↗');
    mapLink.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${station.mapQuery}, Indonesia`)}`;
    mapLink.target = '_blank';
    mapLink.rel = 'noopener noreferrer';
    mapSection.append(mapHeading, mapFrame, mapLink);

    content.append(readings, mapSection);
    detailPanel.replaceChildren(heading, content);
}

function renderCoastalMap() {
    if (typeof window.L === 'undefined') {
        coastalMapElement.replaceChildren(
            createElement('div', 'coastal-map-fallback', 'Peta interaktif OpenStreetMap tidak dapat dimuat (periksa koneksi internet). Anda tetap dapat membuka lokasi per stasiun di Google Maps pada panel detail di bawah.')
        );
        coastalMapNote.textContent = 'Mode cadangan: gunakan detail stasiun untuk membuka Google Maps.';
        return;
    }

    if (!coastalMap) {
        coastalMapElement.replaceChildren();
        coastalMap = window.L.map(coastalMapElement, { scrollWheelZoom: false }).setView([3.325, 117.59], 11);
        window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 18,
            attribution: '&copy; OpenStreetMap contributors'
        }).addTo(coastalMap);
        coastalLayerGroup = window.L.layerGroup().addTo(coastalMap);
    }

    coastalLayerGroup.clearLayers();
    const bounds = [];

    stations.forEach((station) => {
        if (typeof station.latitude !== 'number' || typeof station.longitude !== 'number') return;
        const status = evaluateLevelStatus(station.levelCm, activeThreshold);
        const isSelected = station.id === selectedStationId;
        const coords = [station.latitude, station.longitude];
        bounds.push(coords);

        const marker = window.L.circleMarker(coords, {
            radius: isSelected ? 11 : 8,
            color: isSelected ? '#087e83' : '#ffffff',
            weight: isSelected ? 3 : 2,
            fillColor: status.color,
            fillOpacity: 0.92
        });

        const popupBody = createElement('div');
        popupBody.append(
            createElement('strong', '', `${station.name} (${status.label})`),
            document.createElement('br'),
            document.createTextNode(`Muka air: ${Math.round(station.levelCm)} cm`),
            document.createElement('br'),
            document.createTextNode(`Aliran: ${station.flowMs.toFixed(2)} m/s · Gelombang: ${station.waveM.toFixed(1)} m`)
        );

        marker.bindPopup(popupBody);
        marker.on('click', () => {
            pendingPopupStationId = station.id;
            selectStation(station.id);
        });
        marker.addTo(coastalLayerGroup);
        if (pendingPopupStationId === station.id) {
            marker.openPopup();
            pendingPopupStationId = null;
        }
    });

    if (bounds.length > 0 && !coastalMap.datasetFitted) {
        coastalMap.fitBounds(bounds, { padding: [28, 28], maxZoom: 13 });
        coastalMap.datasetFitted = true;
    }
}

function renderWaveChart(station) {
    const history = station.history.length > 0 ? station.history : [{ month: 'Bulan ini', waveM: station.waveM }];
    const width = 760;
    const height = 250;
    const margin = { top: 20, right: 24, bottom: 42, left: 48 };
    const chartHeight = height - margin.top - margin.bottom;
    const chartWidth = width - margin.left - margin.right;
    const maxValue = Math.max(1.6, Math.ceil(Math.max(...history.map((item) => item.waveM)) * 2) / 2);
    const svg = makeSvgElement('svg', {
        viewBox: `0 0 ${width} ${height}`,
        role: 'img',
        'aria-label': `Grafik batang tinggi gelombang bulanan untuk ${station.name}`
    });
    svg.append(makeSvgElement('title', {}, `Tinggi gelombang bulanan — ${station.name}`));

    for (let step = 0; step <= 4; step += 1) {
        const value = (maxValue * step) / 4;
        const y = margin.top + chartHeight - (value / maxValue) * chartHeight;
        svg.append(
            makeSvgElement('line', { x1: margin.left, y1: y, x2: width - margin.right, y2: y, class: 'history-grid-line' }),
            makeSvgElement('text', { x: margin.left - 10, y: y + 4, class: 'history-axis-label', 'text-anchor': 'end' }, value.toFixed(1))
        );
    }

    const slotWidth = chartWidth / history.length;
    const barWidth = Math.min(54, slotWidth * 0.5);
    history.forEach((record, index) => {
        const barHeight = (record.waveM / maxValue) * chartHeight;
        const x = margin.left + slotWidth * index + (slotWidth - barWidth) / 2;
        const y = margin.top + chartHeight - barHeight;
        const monthLabel = record.month.split(' ')[0];
        const group = makeSvgElement('g', {});
        group.append(
            makeSvgElement('rect', {
                x, y, width: barWidth, height: barHeight, rx: 5,
                class: record.waveM >= 1.2 ? 'history-bar is-warning' : 'history-bar'
            }),
            makeSvgElement('text', { x: x + barWidth / 2, y: y - 8, class: 'history-value-label', 'text-anchor': 'middle' }, record.waveM.toFixed(1)),
            makeSvgElement('text', { x: x + barWidth / 2, y: height - 14, class: 'history-axis-label', 'text-anchor': 'middle' }, monthLabel)
        );
        svg.append(group);
    });

    waveChart.replaceChildren(svg);
}

function renderWaveHistory(station) {
    const history = station.history.length > 0 ? station.history : [{ month: 'Saat ini', waveM: station.waveM }];
    const rows = history.map((record) => {
        const row = createElement('tr');
        const condition = record.waveM >= 1.2 ? 'Waspada' : 'Rendah';
        const statusClass = condition === 'Waspada' ? 'status-caution' : 'status-ok';
        const statusCell = createElement('td');
        statusCell.append(createElement('span', `event-status ${statusClass}`, condition));
        row.append(
            createElement('td', '', record.month),
            createElement('td', 'wave-value', record.waveM.toFixed(1)),
            statusCell
        );
        return row;
    });

    waveHistoryBody.replaceChildren(...rows);
    historyStationName.textContent = station.name;
    renderWaveChart(station);
}

function populateStationSelectors(currentStationId) {
    const fillSelect = (selectElement, includeAllOption = false) => {
        const previousValue = selectElement.value;
        const options = [];
        if (includeAllOption) {
            const allOption = createElement('option', '', 'Semua stasiun');
            allOption.value = 'all';
            options.push(allOption);
        }
        stations.forEach((station) => {
            const option = createElement('option', '', station.name);
            option.value = station.id;
            options.push(option);
        });
        selectElement.replaceChildren(...options);
        if (includeAllOption) {
            selectElement.value = previousValue && [...selectElement.options].some((o) => o.value === previousValue) ? previousValue : 'all';
        } else {
            selectElement.value = currentStationId;
        }
    };

    fillSelect(overviewStationSelect);
    fillSelect(waveStationSelect);
    fillSelect(ingestStationSelect);
    fillSelect(logStationFilter, true);
}

function getFilteredLogs() {
    const sourceLogs = activityLogs.length > 0 ? activityLogs : buildFallbackLogs();
    const stationFilter = logStationFilter.value || 'all';
    const statusFilter = logStatusFilter.value || 'all';

    return sourceLogs.filter((entry) => {
        const status = evaluateLevelStatus(Number(entry.levelCm), activeThreshold).label;
        const matchesStation = stationFilter === 'all' || entry.stationId === stationFilter;
        const matchesStatus = statusFilter === 'all' || status === statusFilter;
        return matchesStation && matchesStatus;
    });
}

function renderActivityLog() {
    const filteredLogs = getFilteredLogs();

    if (filteredLogs.length === 0) {
        const emptyRow = createElement('tr');
        const emptyCell = createElement('td', 'log-empty-cell', 'Tidak ada catatan log yang sesuai dengan filter.');
        emptyCell.colSpan = 5;
        emptyRow.append(emptyCell);
        activityLogBody.replaceChildren(emptyRow);
        return;
    }

    const rows = filteredLogs.map((entry) => {
        const status = evaluateLevelStatus(Number(entry.levelCm), activeThreshold);
        const row = createElement('tr');

        const timeCell = createElement('td');
        const timeEl = document.createElement('time');
        const parsedTime = parseServerTimestamp(entry.recordedAt);
        timeEl.dateTime = parsedTime ? parsedTime.toISOString() : '';
        timeEl.textContent = formatWitaDateTime(entry.recordedAt);
        timeCell.append(timeEl);

        const stationCell = createElement('td');
        stationCell.append(createElement('span', 'sensor-name', entry.area), createElement('small', '', entry.sensor));

        const readingCell = createElement('td');
        readingCell.append(
            createElement('strong', '', `${Math.round(Number(entry.levelCm))} cm`),
            createElement('small', '', `${Number(entry.flowMs).toFixed(2)} m/s · ${Number(entry.waveM).toFixed(1)} m`)
        );

        const statusCell = createElement('td');
        statusCell.append(createElement('span', `event-status ${status.badgeClass}`, status.label));

        row.append(timeCell, stationCell, readingCell, createElement('td', '', status.notice), statusCell);
        return row;
    });

    activityLogBody.replaceChildren(...rows);
}

function exportLogsToCsv() {
    const rows = getFilteredLogs();
    const headers = ['Waktu (WITA)', 'Stasiun', 'Sensor', 'Muka Air (cm)', 'Kecepatan Aliran (m/s)', 'Tinggi Gelombang (m)', 'Status'];
    const escapeCell = (value) => `"${String(value).replaceAll('"', '""')}"`;

    const lines = [
        headers.map(escapeCell).join(','),
        ...rows.map((entry) => {
            const status = evaluateLevelStatus(Number(entry.levelCm), activeThreshold).label;
            return [
                formatWitaDateTime(entry.recordedAt),
                entry.area,
                entry.sensor,
                Math.round(Number(entry.levelCm)),
                Number(entry.flowMs).toFixed(2),
                Number(entry.waveM).toFixed(1),
                status
            ].map(escapeCell).join(',');
        })
    ];

    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `floodwatch-log-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}

function selectStation(stationId) {
    const station = getStation(stationId);
    selectedStationId = station.id;
    localStorage.setItem('floodwatch-selected-station', station.id);
    populateStationSelectors(station.id);
    renderWaterTrendChart(station);
    renderStationCards(station.id);
    renderStationDetail(station);
    renderWaveHistory(station);
    renderCoastalMap();
}

function renderAllViews() {
    updateConnectionIndicators();
    renderOverviewMetrics();
    renderOverviewStations();
    renderActivityLog();
    selectStation(selectedStationId || readPreference('floodwatch-selected-station', stations[0].id));
}

async function loadTelemetry() {
    refreshDataBtn.disabled = true;
    try {
        const response = await fetch('./api/stations.php', {
            headers: { Accept: 'application/json' },
            cache: 'no-store'
        });
        if (!response.ok) throw new Error('Database API tidak tersedia.');

        const payload = await response.json();
        const rawStations = Array.isArray(payload) ? payload : payload?.stations;
        if (!Array.isArray(rawStations) || rawStations.length === 0) {
            throw new Error('Data stasiun dari database tidak valid.');
        }

        stations = normalizeStations(rawStations);
        activityLogs = Array.isArray(payload?.logs) ? payload.logs : buildFallbackLogs();
        databaseConnected = true;
    } catch {
        if (!databaseConnected && activityLogs.length === 0) {
            stations = createDefaultStations();
            activityLogs = buildFallbackLogs();
        }
        databaseConnected = false;
    } finally {
        refreshDataBtn.disabled = false;
        renderAllViews();
    }
}

thresholdForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const threshold = Number(thresholdInput.value);
    if (!thresholdForm.reportValidity()) return;
    if (!Number.isInteger(threshold) || threshold < 50 || threshold > 500 || threshold % 10 !== 0) {
        thresholdInput.setCustomValidity('Masukkan angka 50–500 dengan kelipatan 10.');
        thresholdInput.reportValidity();
        thresholdInput.setCustomValidity('');
        return;
    }

    activeThreshold = threshold;
    localStorage.setItem('floodwatch-alert-threshold', String(threshold));
    thresholdFeedback.textContent = `Batas ${threshold} cm tersimpan di browser ini.`;
    renderAllViews();
});

ingestForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!ingestForm.reportValidity()) return;

    const payload = {
        stationId: ingestStationSelect.value,
        levelCm: Number(ingestLevelInput.value),
        flowMs: Number(ingestFlowInput.value),
        waveM: Number(ingestWaveInput.value)
    };

    ingestSubmitBtn.disabled = true;
    ingestFeedback.textContent = 'Mengirim pembacaan sensor...';

    if (databaseConnected) {
        try {
            const response = await fetch('./api/ingest.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json'
                },
                body: JSON.stringify(payload)
            });
            const result = await response.json();
            if (!response.ok || !result.ok) {
                throw new Error(result.error || 'Gagal menyimpan data sensor.');
            }

            selectedStationId = payload.stationId;
            await loadTelemetry();
            ingestFeedback.textContent = `Tersimpan ke MySQL: ${result.reading.stationName} (${result.reading.levelCm} cm).`;
        } catch (error) {
            ingestFeedback.textContent = error.message;
        } finally {
            ingestSubmitBtn.disabled = false;
        }
        return;
    }

    const targetStation = getStation(payload.stationId);
    const prevLevel = targetStation.levelCm;
    const nowIso = new Date().toISOString();
    targetStation.levelCm = payload.levelCm;
    targetStation.flowMs = payload.flowMs;
    targetStation.waveM = payload.waveM;
    targetStation.recordedAt = nowIso;
    targetStation.trend = payload.levelCm - prevLevel >= 2 ? 'up' : payload.levelCm - prevLevel <= -2 ? 'down' : 'steady';
    targetStation.readings.push({
        id: targetStation.readings.length + 1,
        levelCm: payload.levelCm,
        flowMs: payload.flowMs,
        waveM: payload.waveM,
        recordedAt: nowIso
    });
    if (targetStation.readings.length > 24) targetStation.readings.shift();

    activityLogs.unshift({
        id: `local-${Date.now()}`,
        stationId: targetStation.id,
        stationName: targetStation.name,
        area: targetStation.area,
        sensor: targetStation.sensor,
        levelCm: payload.levelCm,
        flowMs: payload.flowMs,
        waveM: payload.waveM,
        recordedAt: nowIso
    });

    selectedStationId = targetStation.id;
    renderAllViews();
    ingestFeedback.textContent = `Simulasi lokal diperbarui: ${targetStation.name} (${payload.levelCm} cm).`;
    ingestSubmitBtn.disabled = false;
});

document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    const tab = target?.closest('[data-view]');
    if (tab) {
        setView(tab.dataset.view);
        return;
    }

    const navigateButton = target?.closest('[data-navigate]');
    if (navigateButton) {
        setView(navigateButton.dataset.navigate, { focusPanel: true });
        return;
    }

    const presetButton = target?.closest('[data-preset]');
    if (presetButton) {
        const preset = presetButton.dataset.preset;
        if (preset === 'normal') {
            ingestLevelInput.value = String(Math.max(50, Math.round(activeThreshold * 0.65)));
            ingestFlowInput.value = '0.34';
            ingestWaveInput.value = '0.6';
        } else if (preset === 'caution') {
            ingestLevelInput.value = String(Math.round(activeThreshold * 0.88));
            ingestFlowInput.value = '0.58';
            ingestWaveInput.value = '1.2';
        } else if (preset === 'alert') {
            ingestLevelInput.value = String(Math.round(activeThreshold * 1.12));
            ingestFlowInput.value = '0.84';
            ingestWaveInput.value = '1.7';
        }
        ingestFeedback.textContent = 'Nilai contoh diisi. Klik "Kirim Pembacaan Sensor" untuk menguji.';
        return;
    }

    const stationButton = target?.closest('[data-station-id]');
    if (stationButton) {
        selectStation(stationButton.dataset.stationId);
        if (stationButton.hasAttribute('data-open-station')) {
            setView('stations', { focusPanel: true });
        }
    }
});

document.querySelector('.view-nav').addEventListener('keydown', (event) => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();

    const tabs = [...document.querySelectorAll('.nav-tab')];
    const currentIndex = tabs.indexOf(document.activeElement);
    const nextIndex = event.key === 'Home'
        ? 0
        : event.key === 'End'
            ? tabs.length - 1
            : (currentIndex + (event.key === 'ArrowDown' ? 1 : -1) + tabs.length) % tabs.length;
    tabs[nextIndex].focus();
    setView(tabs[nextIndex].dataset.view);
});

overviewStationSelect.addEventListener('change', (event) => selectStation(event.currentTarget.value));
waveStationSelect.addEventListener('change', (event) => selectStation(event.currentTarget.value));
logStationFilter.addEventListener('change', renderActivityLog);
logStatusFilter.addEventListener('change', renderActivityLog);
exportLogsCsvBtn.addEventListener('click', exportLogsToCsv);
refreshDataBtn.addEventListener('click', loadTelemetry);

const storedThreshold = localStorage.getItem('floodwatch-alert-threshold');
const parsedThreshold = Number(storedThreshold);
const thresholdIsValid = storedThreshold !== null
    && Number.isInteger(parsedThreshold)
    && parsedThreshold >= 50
    && parsedThreshold <= 500
    && parsedThreshold % 10 === 0;
activeThreshold = thresholdIsValid ? parsedThreshold : 150;
thresholdInput.value = String(activeThreshold);
thresholdFeedback.textContent = storedThreshold === null
    ? `Batas awal ${activeThreshold} cm`
    : thresholdIsValid
        ? `Batas aktif ${activeThreshold} cm`
        : 'Nilai tersimpan tidak valid; batas awal 150 cm digunakan.';

await loadTelemetry();

const requestedView = new URLSearchParams(window.location.search).get('view');
const initialView = viewIds.includes(requestedView)
    ? requestedView
    : readPreference('floodwatch-active-view', 'overview');
setView(initialView);
updateTimestamp();
window.setInterval(updateTimestamp, 1000);
window.setInterval(() => {
    if (databaseConnected) loadTelemetry();
}, 30000);
