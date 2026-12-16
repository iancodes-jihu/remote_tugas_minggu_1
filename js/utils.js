export function ringkasData(data) {
    if (!Array.isArray(data)) throw new TypeError('Data harus berupa array');
    return {
        totalItem: data.length,
        jumlahTotal: data.reduce((sum, item) => sum + (item.nilai || 0), 0)
    };
}