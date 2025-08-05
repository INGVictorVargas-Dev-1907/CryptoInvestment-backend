import axios from 'axios';
import { Cryptocurrency, PriceHistory } from '../../domain/entities/Cryptocurrency';
import { Candlestick } from '../../domain/entities/Candlestick'; // Asegúrate de importar la nueva entidad
import { CryptocurrencyService } from '../../domain/services/CryptocurrencyService';
import { CryptocurrencyRepository } from '../../domain/repositories/CryptocurrencyRepository';

/**
 * Servicio que consume la API de CoinMarketCap para obtener datos de criptomonedas.
 * También gestiona actualizaciones periódicas y almacenamiento de historial.
 */
export class CoinMarketCapService implements CryptocurrencyService {
  private apiKey: string;
  private baseURL = 'https://pro-api.coinmarketcap.com/v1';
  private updateInterval: NodeJS.Timeout | null = null;
  private socketIo: any = null;

  constructor(
    apiKey: string,
    private cryptoRepository: CryptocurrencyRepository
  ) {
    this.apiKey = apiKey;
  }

  /**
   * Asocia una instancia de Socket.IO para emitir actualizaciones en tiempo real.
   * @param io - Instancia de socket.io
   */
  setSocketIo(io: any) {
    this.socketIo = io;
  }

  /**
   * Obtiene las criptomonedas más recientes desde CoinMarketCap.
   * Si la API falla, retorna datos simulados como fallback.
   * @returns Arreglo de criptomonedas con datos de mercado
   */
  async getLatestCryptocurrencies(): Promise<Cryptocurrency[]> {
    try {
      const response = await axios.get(`${this.baseURL}/cryptocurrency/listings/latest`, {
        headers: {
          'X-CMC_PRO_API_KEY': this.apiKey,
          'Accept': 'application/json'
        },
        params: {
          start: 1,
          limit: 100,
          convert: 'USD'
        }
      });

      return response.data.data;
    } catch (error) {
      console.error('Error fetching cryptocurrencies:', error);
      // Retornar datos de ejemplo en caso de error con la API
      return this.getMockData();
    }
  }

  /**
   * Busca criptomonedas por nombre o símbolo usando CoinMarketCap.
   * Si la API falla, filtra localmente sobre datos simulados.
   * @param query - Texto de búsqueda (ej. "btc", "eth")
   * @returns Arreglo de criptomonedas que coinciden
   */
  async searchCryptocurrencies(query: string): Promise<Cryptocurrency[]> {
    try {
      // Obtener la lista completa de criptomonedas
      const mapResponse = await axios.get(`${this.baseURL}/cryptocurrency/map`, {
        headers: {
          'X-CMC_PRO_API_KEY': this.apiKey,
          'Accept': 'application/json'
        }
      });

      // Filtrar por nombre o símbolo localmente
      const filtered = mapResponse.data.data.filter((crypto: any) =>
        crypto.name.toLowerCase().includes(query.toLowerCase()) ||
        crypto.symbol.toLowerCase().includes(query.toLowerCase())
      );

      // Verificar si se encontró al menos una coincidencia
      if (filtered.length === 0) {
        throw new Error(`No se encontraron criptomonedas que coincidan con "${query}"`);
      }

      // Limitar a 10 resultados y construir los símbolos
      const symbols = filtered.slice(0, 10).map((crypto: any) => crypto.symbol).join(',');

      // Consultar cotizaciones actuales
      const quotesResponse = await axios.get(`${this.baseURL}/cryptocurrency/quotes/latest`, {
        headers: {
          'X-CMC_PRO_API_KEY': this.apiKey,
          'Accept': 'application/json'
        },
        params: {
          symbol: symbols,
          convert: 'USD'
        }
      });

      // Devolver el array de objetos de tipo Cryptocurrency
      return Object.values(quotesResponse.data.data);
    } catch (error: any) {
      console.error('Error searching cryptocurrencies:', error?.response?.data || error.message);

      // Como fallback: usar datos de ejemplo
      const mockData = this.getMockData();
      return mockData.filter(crypto =>
        crypto.name.toLowerCase().includes(query.toLowerCase()) ||
        crypto.symbol.toLowerCase().includes(query.toLowerCase())
      );
    }
  }

  /**
   * Obtiene el historial de precios desde el repositorio local.
   * @param symbol - Símbolo de la criptomoneda
   * @param period - Período de consulta (ej. "1h", "24h")
   * @returns Arreglo de registros de precios
   */
  async getPriceHistory(symbol: string, period: string): Promise<PriceHistory[]> {
    return this.cryptoRepository.getPriceHistory(symbol, period);
  }
  
  /**
   * Obtiene los datos de velas (open, high, low, close) para una criptomoneda
   * en un período de tiempo y con una granularidad determinada.
   * @param symbol - Símbolo de la criptomoneda (ej. "BTC")
   * @param period - Período de consulta total (ej. "24h", "7d")
   * @returns Arreglo de datos de velas con timestamp
   */
  async getCandlestickData(symbol: string, period: string): Promise<Candlestick[]> {
    // La responsabilidad del servicio es delegar la solicitud de datos al repositorio
    return this.cryptoRepository.getCandlestickData(symbol, period);
  }

  /**
   * Inicia el proceso de actualización periódica de precios.
   * Guarda historial en la base de datos y emite eventos vía WebSocket.
   */
  startPriceUpdates(): void {
    // Actualizar precios cada 30 segundos
    this.updateInterval = setInterval(async () => {
      try {
        const cryptocurrencies = await this.getLatestCryptocurrencies();
        
        // Guardar historial de precios
        for (const crypto of cryptocurrencies.slice(0, 20)) { // Solo top 20
          await this.cryptoRepository.savePriceHistory(
            crypto.symbol,
            crypto.quote.USD.price
          );
        }
        
        // Emitir actualización via WebSocket
        if (this.socketIo) {
          this.socketIo.emit('priceUpdate', cryptocurrencies);
        }
        
        console.log(`✅ Precios actualizados: ${new Date().toISOString()}`);
      } catch (error) {
        console.error('Error updating prices:', error);
      }
    }, 30000); // 30 segundos

    console.log('🚀 Actualizaciones de precios iniciadas');
  }

  /**
   * Detiene el proceso de actualización periódica de precios.
   */
  stopPriceUpdates(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
      console.log('⏹️  Actualizaciones de precios detenidas');
    }
  }

  /**
   * Retorna datos simulados de criptomonedas como fallback.
   * Se usa cuando la API externa falla.
   * @returns Arreglo de criptomonedas simuladas
   */
  private getMockData(): Cryptocurrency[] {
    return [
      {
        id: 1,
        name: 'Bitcoin',
        symbol: 'BTC',
        slug: 'bitcoin',
        quote: {
          USD: {
            price: 42000,
            percent_change_1h: 0.15,
            percent_change_24h: 2.43,
            percent_change_7d: -1.25,
            volume_24h: 15500000000,
            market_cap: 820000000000,
            last_updated: new Date().toISOString()
          }
        }
      },
      {
        id: 1027,
        name: 'Ethereum',
        symbol: 'ETH',
        slug: 'ethereum',
        quote: {
          USD: {
            price: 2500,
            percent_change_1h: -0.25,
            percent_change_24h: 1.85,
            percent_change_7d: 3.15,
            volume_24h: 8200000000,
            market_cap: 300000000000,
            last_updated: new Date().toISOString()
          }
        }
      },
      {
        id: 825,
        name: 'Tether',
        symbol: 'USDT',
        slug: 'tether',
        quote: {
          USD: {
            price: 1.00,
            percent_change_1h: 0.01,
            percent_change_24h: 0.02,
            percent_change_7d: -0.01,
            volume_24h: 25000000000,
            market_cap: 95000000000,
            last_updated: new Date().toISOString()
          }
        }
      }
    ];
  }
}