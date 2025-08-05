import { Router } from 'express';
import { CryptocurrencyController } from '../controllers/CryptocurrencyController';

/**
 * @openapi
 * tags:
 *   - name: Cryptocurrency
 *     description: Endpoints relacionados con criptomonedas
 */

/**
 * @openapi
 * components:
 *   schemas:
 *     Cryptocurrency:
 *       type: object
 *       properties:
 *         symbol:
 *           type: string
 *           example: "BTC"
 *         name:
 *           type: string
 *           example: "Bitcoin"
 *         price:
 *           type: number
 *           example: 29123.45
 *         change24h:
 *           type: number
 *           example: -2.34
 *     PriceHistoryPoint:
 *       type: object
 *       properties:
 *         timestamp:
 *           type: string
 *           format: date-time
 *           example: "2025-08-04T12:00:00Z"
 *         price:
 *           type: number
 *           example: 28900.12
 *     CandlestickPoint:
 *       type: object
 *       properties:
 *         timestamp:
 *           type: string
 *           format: date-time
 *           example: "2025-08-04T12:00:00Z"
 *         open:
 *           type: number
 *           example: 28900.12
 *         high:
 *           type: number
 *           example: 29150.75
 *         low:
 *           type: number
 *           example: 28850.20
 *         close:
 *           type: number
 *           example: 29123.45
 *         volume:
 *           type: number
 *           example: 125000000
 */

/**
 * @openapi
 * /crypto/latest:
 *   get:
 *     summary: Obtener listado de criptomonedas más recientes
 *     tags:
 *       - Cryptocurrency
 *     responses:
 *       '200':
 *         description: Lista de criptomonedas obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Cryptocurrency'
 *       '500':
 *         description: Error interno al obtener datos
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Error interno del servidor"
 */

/**
 * @openapi
 * /crypto/search:
 *   get:
 *     summary: Buscar criptomonedas por nombre o símbolo
 *     tags:
 *       - Cryptocurrency
 *     parameters:
 *       - name: q
 *         in: query
 *         required: true
 *         schema:
 *           type: string
 *         description: Término de búsqueda
 *     responses:
 *       '200':
 *         description: Resultados de búsqueda exitosos
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Cryptocurrency'
 *       '400':
 *         description: Parámetro inválido o error en la búsqueda
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Parámetro de búsqueda inválido"
 */

/**
 * @openapi
 * /crypto/history/{symbol}:
 *   get:
 *     summary: Obtener historial de precios de una criptomoneda
 *     tags:
 *       - Cryptocurrency
 *     parameters:
 *       - name: symbol
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: Símbolo de la criptomoneda (ej. BTC)
 *       - name: period
 *         in: query
 *         required: false
 *         schema:
 *           type: string
 *           enum: [1h, 24h, 7d, 30d]
 *           default: 24h
 *         description: Periodo de tiempo para el historial
 *     responses:
 *       '200':
 *         description: Historial de precios obtenido exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/PriceHistoryPoint'
 *       '400':
 *         description: Parámetros inválidos o error en la consulta
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Símbolo no válido o período incorrecto"
 */

/**
 * @openapi
 * /crypto/candlestick/{symbol}:
 *   get:
 *     summary: Obtener datos de velas (OHLC) de una criptomoneda
 *     tags:
 *       - Cryptocurrency
 *     parameters:
 *       - name: symbol
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: Símbolo de la criptomoneda (ej. BTC)
 *       - name: period
 *         in: query
 *         required: false
 *         schema:
 *           type: string
 *           enum: [1h, 24h, 7d, 30d]
 *           default: 24h
 *         description: Periodo de tiempo para los datos de velas
 *     responses:
 *       '200':
 *         description: Datos de velas obtenidos exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/CandlestickPoint'
 *       '400':
 *         description: Parámetros inválidos o error en la consulta
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Símbolo no válido o período incorrecto"
 */

export const createCryptoRoutes = (cryptoController: CryptocurrencyController): Router => {
  const router = Router();

  /**
   * @route GET /crypto/latest
   * @desc Lista las criptomonedas más recientes
   * @access Público
   */
  router.get('/latest', cryptoController.getLatest);

  /**
   * @route GET /crypto/search?q=btc
   * @desc Busca criptomonedas por nombre o símbolo
   * @access Público
   */
  router.get('/search', cryptoController.search);

  /**
   * @route GET /crypto/history/:symbol?period=24h
   * @desc Obtiene historial de precios para una criptomoneda
   * @access Público
   */
  router.get('/history/:symbol', cryptoController.getPriceHistory);

  /**
   * @route GET /crypto/candlestick/:symbol?period=24h
   * @desc Obtiene datos de velas para una criptomoneda
   * @access Público
   */
  router.get('/candlestick/:symbol', cryptoController.getCandlestickData);

  return router;
};
