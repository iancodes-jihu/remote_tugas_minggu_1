// js/app.js - Floodwatch IoT Script Utama (Module)

// D.2: Pembuatan Array Objek Inventaris
const inventaris = [
    { id: 1, nama: 'Sensor Ultrasonik JSN-SR04T', kategori: 'Sensor', jumlah: 12, kondisi: 'Baik' },
    { id: 2, nama: 'LoRaWAN Gateway Node', kategori: 'Gateway', jumlah: 4, kondisi: 'Baik' },
    { id: 3, nama: 'Baterai Solar Cell 12V', kategori: 'Daya', jumlah: 8, kondisi: 'Perlu Perbaikan' },
    { id: 4, nama: 'Modul Microcontroller ESP32', kategori: 'Mikrokontroler', jumlah: 15, kondisi: 'Baik' },
    { id: 5, nama: 'Kabel Sensor Water Level 10m', kategori: 'Kabel', jumlah: 6, kondisi: 'Rusak' },
    { id: 6, nama: 'Sensor Muka Air Radar', kategori: 'Sensor', jumlah: 5, kondisi: 'Baik' }
];

console.log('Data Inventaris IoT:', inventaris);

// D.3: Penggunaan filter untuk Mengambil Alat Kondisi "Baik"
const alatBaik = inventaris.filter(item => item.kondisi === 'Baik');

// D.4: Penggunaan map untuk Menghasilkan Array Nama Alat
const namaAlat = inventaris.map(item => item.nama);

// D.5: Penggunaan reduce untuk Menghitung Total Jumlah Alat
const totalUnit = inventaris.reduce((acc, item) => acc + item.jumlah, 0);

// D.6: Pembuatan Fungsi ringkasInventaris(data)
function ringkasInventaris(data) {
    if (!Array.isArray(data)) {
        throw new TypeError('Argument harus berupa Array data inventaris');
    }

    const jenisAlat = data.length;
    const totalUnit = data.reduce((acc, item) => acc + item.jumlah, 0);
    const perluCek = data.filter(item => item.kondisi !== 'Baik').length;

    return {
        jenisAlat,
        totalUnit,
        perluCek
    };
}

// D.7: Penampilan Hasil Sementara di Console
console.log('--- D.7 Output Console Inventaris ---');
console.table(alatBaik);
console.log('Array Nama Alat:', namaAlat);
console.log('Total Unit Alat (Reduce):', totalUnit);
console.log('Ringkasan Statistik Inventaris:', ringkasInventaris(inventaris));
