import { Request, Response } from 'express';
import { CryptocurrencyUseCases } from '../../../application/usecases/CryptocurrencyUseCases';

/**
 * Controlador HTTP para operaciones relacionadas con criptomonedas.
 * Expone endpoints para obtener precios actuales, buscar criptos y consultar historial.
 */
export class CryptocurrencyController {
  constructor(private cryptoUseCases: CryptocurrencyUseCases) {}

  /**
   * Endpoint para obtener las criptomonedas más recientes.
   * @route GET /cryptos
   * @returns 200 con arreglo de criptomonedas o 500 si falla la API
   */
  getLatest = async (req: Request, res: Response): Promise<void> => {
    try {
      const result = await this.cryptoUseCases.getLatestCryptocurrencies();
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  };

  /**
   * Endpoint para buscar criptomonedas por nombre o símbolo.
   * @route GET /cryptos/search?q=btc
   * @query q - Texto de búsqueda
   * @returns 200 con resultados o 400 si la consulta es inválida
   */
  search = async (req: Request, res: Response): Promise<void> => {
    try {
      const { q } = req.query;
      const result = await this.cryptoUseCases.searchCryptocurrencies(q as string);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  /**
   * Endpoint para obtener el historial de precios de una criptomoneda.
   * @route GET /cryptos/:symbol/history?period=24h
   * @param symbol - Símbolo de la criptomoneda
   * @query period - Período de consulta (por defecto "24h")
   * @returns 200 con historial o 400 si el símbolo o período son inválidos
   */
  getPriceHistory = async (req: Request, res: Response): Promise<void> => {
    try {
      const { symbol } = req.params;
      const { period = '24h' } = req.query;
      const result = await this.cryptoUseCases.getPriceHistory(symbol, period as string);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  /**
   * Endpoint para obtener los datos de velas (OHLC) de una criptomoneda.
   * @route GET /cryptos/:symbol/candlestick?period=24h
   * @param symbol - Símbolo de la criptomoneda
   * @query period - Período de consulta (por defecto "24h")
   * @returns 200 con los datos de velas o 400 si el símbolo o período son inválidos
   */
  getCandlestickData = async (req: Request, res: Response): Promise<void> => {
    try {
      const { symbol } = req.params;
      const { period = '24h' } = req.query;
      const result = await this.cryptoUseCases.getCandlestickData(symbol, period as string);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };
}