// js/utils.js - Modul Utilitas Pengolahan Data

/**
 * Meringkas data statistik dari array objek
 * @param {Array} data - Array data inventaris/telemetri
 * @returns {Object} Objek ringkasan statistik
 */
export function ringkasData(data) {
    if (!Array.isArray(data)) {
        throw new TypeError('Data harus berupa array');
    }

    const totalData = data.length;
    const totalUnit = data.reduce((acc, item) => acc + item.jumlah, 0);
    const perluPerhatian = data.filter(item => item.kondisi !== 'Baik').length;

    return {
        totalData,
        totalUnit,
        perluPerhatian
    };
}

/**
 * Mencari item berdasarkan ID
 * @param {Array} data - Array data inventaris/telemetri
 * @param {number|string} idDicari - ID item yang dicari
 * @returns {Object|undefined} Objek item jika ditemukan
 */
export function cariBerdasarkanId(data, idDicari) {
    if (!Array.isArray(data)) {
        throw new TypeError('Data harus berupa array');
    }

    return data.find(item => item.id === idDicari);
}
