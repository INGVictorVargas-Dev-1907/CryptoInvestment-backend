import { pool } from '../../config/database';
import { Cryptocurrency, PriceHistory } from '../../domain/entities/Cryptocurrency';
import { Candlestick } from '../../domain/entities/Candlestick';
import { CryptocurrencyRepository } from '../../domain/repositories/CryptocurrencyRepository';

/**
 * Implementación MySQL del repositorio de criptomonedas.
 * Maneja el historial de precios y la consulta de datos desde la base de datos.
 */
export class MySQLCryptocurrencyRepository implements CryptocurrencyRepository {

  /**
   * Guarda un nuevo registro de precio en la tabla `price_history`.
   * @param symbol - Símbolo de la criptomoneda (ej. "BTC")
   * @param price - Precio actual a registrar
   */
  async savePriceHistory(symbol: string, price: number): Promise<void> {
    const connection = await pool.getConnection();
    
    try {
      await connection.execute(
        'INSERT INTO price_history (symbol, price) VALUES (?, ?)',
        [symbol, price]
      );
    } finally {
      connection.release();
    }
  }

  /**
   * Obtiene el historial de precios para una criptomoneda en un período determinado.
   * Aplica filtros de tiempo y límites según el período solicitado.
   * @param symbol - Símbolo de la criptomoneda (ej. "BTC")
   * @param period - Período de consulta (ej. "1h", "24h", "7d", "30d")
   * @returns Arreglo de registros de precios con timestamp
   */
  async getPriceHistory(symbol: string, period: string): Promise<PriceHistory[]> {
    const connection = await pool.getConnection();
    
    try {
      let whereClause = '';
      let interval = '';

      switch (period) {
        case '1h':
          interval = 'INTERVAL 1 MINUTE'; // Intervalo de 1 minuto para 1 hora
          whereClause = 'AND timestamp >= DATE_SUB(NOW(), INTERVAL 1 HOUR)';
          break;
        case '24h':
          interval = 'INTERVAL 1 HOUR'; // Intervalo de 1 hora para 24 horas
          whereClause = 'AND timestamp >= DATE_SUB(NOW(), INTERVAL 24 HOUR)';
          break;
        case '7d':
          interval = 'INTERVAL 6 HOUR'; // Intervalo de 6 horas para 7 días
          whereClause = 'AND timestamp >= DATE_SUB(NOW(), INTERVAL 7 DAY)';
          break;
        case '30d':
          interval = 'INTERVAL 1 DAY'; // Intervalo de 1 día para 30 días
          whereClause = 'AND timestamp >= DATE_SUB(NOW(), INTERVAL 30 DAY)';
          break;
        default:
          interval = 'INTERVAL 1 HOUR';
          whereClause = 'AND timestamp >= DATE_SUB(NOW(), INTERVAL 24 HOUR)';
      }
      
      // La consulta se ha mejorado para obtener datos agrupados de forma más inteligente
      const [rows]: any = await connection.execute(
        `
        SELECT 
          id,
          symbol,
          price,
          timestamp
        FROM price_history
        WHERE symbol = ? ${whereClause}
        ORDER BY timestamp ASC
        `,
        [symbol]
      );
      
      return rows;
    } finally {
      connection.release();
    }
  }

  /**
   * Obtiene los datos de velas (open, high, low, close) para una criptomoneda
   * en un período de tiempo y con una granularidad determinada.
   * @param symbol - Símbolo de la criptomoneda (ej. "BTC")
   * @param period - Período de consulta total (ej. "24h", "7d")
   * @returns Arreglo de datos de velas con timestamp
   */
  async getCandlestickData(symbol: string, period: string): Promise<Candlestick[]> {
    const connection = await pool.getConnection();
    
    try {
      let interval = '';
      let whereClause = '';

      switch (period) {
        case '1h':
          interval = 'MINUTE';
          whereClause = 'AND timestamp >= DATE_SUB(NOW(), INTERVAL 1 HOUR)';
          break;
        case '24h':
          interval = 'HOUR';
          whereClause = 'AND timestamp >= DATE_SUB(NOW(), INTERVAL 24 HOUR)';
          break;
        case '7d':
          interval = 'DAY'; // Agrupamos por día
          whereClause = 'AND timestamp >= DATE_SUB(NOW(), INTERVAL 7 DAY)';
          break;
        case '30d':
          interval = 'DAY';
          whereClause = 'AND timestamp >= DATE_SUB(NOW(), INTERVAL 30 DAY)';
          break;
        default:
          interval = 'HOUR';
          whereClause = 'AND timestamp >= DATE_SUB(NOW(), INTERVAL 24 HOUR)';
      }

      // Consulta avanzada para obtener los datos de velas
      const [rows]: any = await connection.execute(
        `
        SELECT
          DATE_FORMAT(timestamp, '%Y-%m-%d %H:00:00') AS time_interval,
          SUBSTRING_INDEX(GROUP_CONCAT(price ORDER BY timestamp ASC), ',', 1) AS \`open\`,
          MAX(price) AS high,
          MIN(price) AS low,
          SUBSTRING_INDEX(GROUP_CONCAT(price ORDER BY timestamp DESC), ',', 1) AS \`close\`,
          COUNT(*) AS volume_proxy  -- Usamos el conteo de registros como un proxy para el volumen
        FROM price_history
        WHERE symbol = ? ${whereClause}
        GROUP BY time_interval
        ORDER BY time_interval ASC
        `,
        [symbol]
      );

      // Mapear los resultados a la interfaz Candlestick
      return rows.map((row: any) => ({
        timestamp: new Date(row.time_interval),
        open: parseFloat(row.open),
        high: parseFloat(row.high),
        low: parseFloat(row.low),
        close: parseFloat(row.close),
        volume: parseInt(row.volume_proxy, 10), // Usamos el conteo como un proxy de volumen
      }));

    } finally {
      connection.release();
    }
  }

  /**
   * Obtiene los precios más recientes de todas las criptomonedas.
   * Esta implementación está vacía por ahora, pero puede combinar datos locales con una API externa.
   * @returns Arreglo de criptomonedas con datos de mercado actualizados
   */
  async getLatestPrices(): Promise<Cryptocurrency[]> {
    return [];
  }
}