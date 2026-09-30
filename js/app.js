// js/app.js - Floodwatch IoT App Module

// 1. Impor fungsi dari utils.js
import { ringkasData, cariBerdasarkanId } from './utils.js';

// 2. Dataset Array of Objects relevan dengan tema Floodwatch IoT
const dataSensor = [
    { id: 1, nama: 'Sensor Ultrasonik JSN-SR04T', kategori: 'Sensor', jumlah: 12, kondisi: 'Baik', lokasi: 'Dermaga Juata Laut' },
    { id: 2, nama: 'LoRaWAN Gateway Node', kategori: 'Gateway', jumlah: 4, kondisi: 'Baik', lokasi: 'Pelabuhan Lingkas' },
    { id: 3, nama: 'Baterai Solar Cell 12V', kategori: 'Daya', jumlah: 8, kondisi: 'Perlu Perbaikan', lokasi: 'Dermaga Juata Laut' },
    { id: 4, nama: 'Modul Microcontroller ESP32', kategori: 'Mikrokontroler', jumlah: 15, kondisi: 'Baik', lokasi: 'Stasiun Mamburungan' },
    { id: 5, nama: 'Kabel Sensor Water Level 10m', kategori: 'Kabel', jumlah: 6, kondisi: 'Rusak', lokasi: 'Pelabuhan Lingkas' },
    { id: 6, nama: 'Sensor Muka Air Radar', kategori: 'Sensor', jumlah: 5, kondisi: 'Baik', lokasi: 'Dermaga Juata Laut' }
];

// 3. Eksekusi pengolahan data di dalam blok try...catch
try {
    console.log('=== DATASET INVENTARIS FLOODWATCH IOT ===');
    console.table(dataSensor);

    // Filter data kondisi 'Baik' & lokasi 'Dermaga Juata Laut' -> console.table(...)
    const dataFiltered = dataSensor.filter(item => item.kondisi === 'Baik' && item.lokasi === 'Dermaga Juata Laut');
    console.log('\nDATA SENSOR KONDISI BAIK (DERMAGA JUATA LAUT)');
    console.table(dataFiltered);

    // Panggil ringkasData(...) -> console.log(...)
    const ringkasan = ringkasData(dataSensor);
    console.log('\nSTATISTIK RINGKASAN DATA (ringkasData)');
    console.table(ringkasan);

    // Panggil cariBerdasarkanId(...) -> console.log(...)
    const itemDitemukan = cariBerdasarkanId(dataSensor, 4);
    console.log('\nPENCARIAN SENSOR ID 4 (cariBerdasarkanId)');
    console.log(itemDitemukan);

    // Gunakan .map(), destructuring, dan template literal untuk mencetak ringkasan string per item
    console.log('\nRINGKASAN DATA SENSOR');
    const listRingkasanString = dataSensor.map(item => {
        const { id, nama, kategori, jumlah, kondisi, lokasi } = item;
        return `Sensor "${nama}" (${kategori}) jumlah ${jumlah} unit dengan kondisi ${kondisi} berada di ${lokasi}.`;
    });
    listRingkasanString.forEach(str => console.log(str));

    // Uji coba penanganan error (berikan argumen non-array ke ringkasData)
    console.log('\nPENGUJIAN ERROR HANDLING (Memanggil ringkasData dengan Non-Array)');
    ringkasData("bukan_array_invalid");

} catch (error) {
    console.error('TypeError Ditangkap:', error.message);
}
