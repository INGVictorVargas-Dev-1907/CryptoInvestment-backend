import { Cryptocurrency, PriceHistory } from '../entities/Cryptocurrency';
import { Candlestick } from '../entities/Candlestick';

/**
 * Contrato para el repositorio de criptomonedas.
 * Define operaciones para guardar historial de precios, consultar precios actuales y obtener historial por período.
 */
export interface CryptocurrencyRepository {
  /**
   * Guarda un nuevo registro de precio en el historial para una criptomoneda.
   * @param symbol - Símbolo de la criptomoneda (ej. "BTC")
   * @param price - Precio actual a registrar
   * @returns Promesa que se resuelve cuando el registro ha sido guardado
   */
  savePriceHistory(symbol: string, price: number): Promise<void>;

  /**
   * Obtiene el historial de precios para una criptomoneda en un período determinado.
   * @param symbol - Símbolo de la criptomoneda (ej. "BTC")
   * @param period - Período de consulta (ej. "1h", "24h", "7d", "30d")
   * @returns Arreglo de registros de precios con timestamp
   */
  getPriceHistory(symbol: string, period: string): Promise<PriceHistory[]>;

  /**
   * Obtiene los precios más recientes de todas las criptomonedas disponibles.
   * @returns Arreglo de criptomonedas con sus datos de mercado actualizados
   */
  getLatestPrices(): Promise<Cryptocurrency[]>;

  /**
   * Obtiene los datos de velas (open, high, low, close) para una criptomoneda
   * en un período de tiempo y con una granularidad determinada.
   * @param symbol - Símbolo de la criptomoneda (ej. "BTC")
   * @param period - Período de consulta total (ej. "24h", "7d")
   * @returns Arreglo de datos de velas con timestamp
   */
  getCandlestickData(symbol: string, period: string): Promise<Candlestick[]>;
}