function celda(valor: string | number): string {
    let texto = String(valor);
    if (/^[=+\-@]/.test(texto) && typeof valor === 'string') {
        texto = "'" + texto;
    }
    return '"' + texto.replace(/"/g, '""') + '"';
}

export function descargarCsv(nombre: string, columnas: string[], filas: (string | number)[][]): void {
    const lineas = [columnas, ...filas].map((fila) => fila.map(celda).join(','));
    // El BOM hace que Excel lea bien las tildes
    const blob = new Blob(['\ufeff' + lineas.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = nombre + '.csv';
    enlace.click();
    URL.revokeObjectURL(url);
}