import { CryptocurrencyService } from '../../domain/services/CryptocurrencyService';
import { Cryptocurrency, PriceHistory } from '../../domain/entities/Cryptocurrency';
import { Candlestick } from '../../domain/entities/Candlestick'; // Importamos la nueva entidad

/**
 * Casos de uso relacionados con criptomonedas.
 * Encapsula validaciones y delega en el servicio de criptomonedas.
 */
export class CryptocurrencyUseCases {
  constructor(private cryptoService: CryptocurrencyService) {}

  /**
   * Obtiene las criptomonedas más recientes disponibles.
   * * @returns Lista de criptomonedas actualizadas
   */
  async getLatestCryptocurrencies(): Promise<Cryptocurrency[]> {
    return this.cryptoService.getLatestCryptocurrencies();
  }

  /**
   * Busca criptomonedas por nombre o símbolo.
   * * @param query - Texto de búsqueda (nombre o símbolo)
   * @returns Lista de criptomonedas que coinciden con la búsqueda
   * @throws Error si la consulta está vacía o si el símbolo es inválido
   */
  async searchCryptocurrencies(query: string): Promise<Cryptocurrency[]> {
    if (!query || query.trim().length < 1) {
      throw new Error('La consulta de búsqueda es requerida');
    }

    try {
      return await this.cryptoService.searchCryptocurrencies(query.trim());
    } catch (error: any) {
      // Manejo específico para errores de búsqueda inválida
      if (error?.response?.status === 400) {
        throw new Error(`La búsqueda falló: el símbolo "${query}" no es válido.`);
      }
      throw error;
    }
  }

  /**
   * Obtiene el historial de precios de una criptomoneda en un período específico.
   * * @param symbol - Símbolo de la criptomoneda (ej. BTC, ETH)
   * @param period - Período de tiempo (1h, 24h, 7d, 30d)
   * @returns Lista de precios históricos
   * @throws Error si el símbolo está vacío o el período es inválido
   */
  async getPriceHistory(symbol: string, period: string): Promise<PriceHistory[]> {
    if (!symbol) {
      throw new Error('El símbolo es requerido');
    }

    const validPeriods = ['1h', '24h', '7d', '30d'];
    if (!validPeriods.includes(period)) {
      throw new Error('Período inválido. Use: 1h, 24h, 7d, 30d');
    }

    return this.cryptoService.getPriceHistory(symbol.toUpperCase(), period);
  }

  /**
   * Obtiene los datos de velas (open, high, low, close) de una criptomoneda en un período específico.
   * * @param symbol - Símbolo de la criptomoneda (ej. BTC, ETH)
   * @param period - Período de tiempo (1h, 24h, 7d, 30d)
   * @returns Lista de datos de velas
   * @throws Error si el símbolo está vacío o el período es inválido
   */
  async getCandlestickData(symbol: string, period: string): Promise<Candlestick[]> {
    if (!symbol) {
      throw new Error('El símbolo es requerido');
    }

    const validPeriods = ['1h', '24h', '7d', '30d'];
    if (!validPeriods.includes(period)) {
      throw new Error('Período inválido. Use: 1h, 24h, 7d, 30d');
    }

    // Delega al servicio de criptomonedas para obtener los datos
    return this.cryptoService.getCandlestickData(symbol.toUpperCase(), period);
  }

  /**
   * Inicia la actualización periódica de precios en tiempo real.
   * Ideal para WebSockets o polling.
   */
  startPriceUpdates(): void {
    this.cryptoService.startPriceUpdates();
  }

  /**
   * Detiene la actualización periódica de precios.
   * Útil para liberar recursos o al cerrar sesión.
   */
  stopPriceUpdates(): void {
    this.cryptoService.stopPriceUpdates();
  }
}