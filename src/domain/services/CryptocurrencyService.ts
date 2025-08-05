import { Cryptocurrency, PriceHistory } from '../entities/Cryptocurrency';
import { Candlestick } from '../entities/Candlestick'; // Importamos la nueva entidad

/**
 * Contrato para el servicio de criptomonedas.
 * Define operaciones para consultar precios actuales, historial y controlar actualizaciones periódicas.
 */
export interface CryptocurrencyService {

  /**
   * Obtiene la lista de criptomonedas con sus precios más recientes.
   * Se usa para mostrar el estado actual del mercado en la UI.
   * @returns Arreglo de criptomonedas con datos de mercado actualizados
   */
  getLatestCryptocurrencies(): Promise<Cryptocurrency[]>;

  /**
   * Busca criptomonedas por nombre, símbolo o slug.
   * Se usa para filtrar resultados en la barra de búsqueda.
   * @param query - Texto de búsqueda (ej. "bit", "eth")
   * @returns Arreglo de criptomonedas que coinciden con el criterio
   */
  searchCryptocurrencies(query: string): Promise<Cryptocurrency[]>;

  /**
   * Obtiene el historial de precios para una criptomoneda en un período determinado.
   * Se usa para graficar tendencias y análisis temporal.
   * @param symbol - Símbolo de la criptomoneda (ej. "BTC")
   * @param period - Período de consulta (ej. "1h", "24h", "7d", "30d")
   * @returns Arreglo de registros de precios con timestamp
   */
  getPriceHistory(symbol: string, period: string): Promise<PriceHistory[]>;

  /**
   * Obtiene los datos de velas (open, high, low, close) para una criptomoneda
   * en un período de tiempo y con una granularidad determinada.
   * @param symbol - Símbolo de la criptomoneda (ej. "BTC")
   * @param period - Período de consulta total (ej. "24h", "7d")
   * @returns Arreglo de datos de velas con timestamp
   */
  getCandlestickData(symbol: string, period: string): Promise<Candlestick[]>;

  /**
   * Inicia el proceso automático de actualización de precios.
   * Puede usar intervalos o WebSocket para mantener los datos sincronizados.
   */
  startPriceUpdates(): void;

  /**
   * Detiene el proceso automático de actualización de precios.
   * Se usa para liberar recursos o pausar la sincronización.
   */
  stopPriceUpdates(): void;
}