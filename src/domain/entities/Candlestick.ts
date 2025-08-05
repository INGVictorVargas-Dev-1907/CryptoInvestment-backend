/**
 * Representa los datos de un punto de tiempo para un gráfico de velas.
 * Incluye los precios de apertura, máximo, mínimo y cierre, así como el volumen de operaciones.
 * Se utiliza para visualizar el historial de precios de una criptomoneda.
 */
export interface Candlestick {
    timestamp: Date;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
}