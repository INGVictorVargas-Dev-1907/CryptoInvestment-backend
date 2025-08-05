import { Router } from 'express';
import { PortfolioController } from '../controllers/PortfolioController';

/**
 * @openapi
 * tags:
 *   - name: Portfolio
 *     description: Endpoints para gestión del portafolio de criptomonedas
 */

/**
 * @openapi
 * components:
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *   schemas:
 *     PortfolioItem:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         symbol:
 *           type: string
 *           example: "ETH"
 *         amount:
 *           type: number
 *           example: 2.5
 *         userId:
 *           type: integer
 *           example: 42
 */

/**
 * @openapi
 * /portfolio:
 *   get:
 *     summary: Obtener el portafolio del usuario autenticado
 *     tags:
 *       - Portfolio
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Portafolio obtenido exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/PortfolioItem'
 *       500:
 *         description: Error interno al obtener el portafolio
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
 * /portfolio:
 *   post:
 *     summary: Agregar una criptomoneda al portafolio
 *     tags:
 *       - Portfolio
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - symbol
 *             properties:
 *               symbol:
 *                 type: string
 *                 example: "BTC"
 *               amount:
 *                 type: number
 *                 default: 1
 *                 example: 0.75
 *     responses:
 *       201:
 *         description: Criptomoneda agregada al portafolio
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PortfolioItem'
 *       400:
 *         description: Error de validación o datos inválidos
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Símbolo inválido o cantidad negativa"
 */

/**
 * @openapi
 * /portfolio/{id}:
 *   put:
 *     summary: Actualizar cantidad de una criptomoneda en el portafolio
 *     tags:
 *       - Portfolio
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del item en el portafolio
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - amount
 *             properties:
 *               amount:
 *                 type: number
 *                 example: 3.0
 *     responses:
 *       200:
 *         description: Item actualizado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PortfolioItem'
 *       404:
 *         description: Item no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Item de portfolio no encontrado"
 *       400:
 *         description: Error de validación
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Cantidad inválida"
 */

/**
 * @openapi
 * /portfolio/{id}:
 *   delete:
 *     summary: Eliminar una criptomoneda del portafolio
 *     tags:
 *       - Portfolio
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del item en el portafolio
 *     responses:
 *       204:
 *         description: Item eliminado exitosamente
 *       404:
 *         description: Item no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Item de portfolio no encontrado"
 *       400:
 *         description: Error en la solicitud
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "ID inválido"
 */

export const createPortfolioRoutes = (
  portfolioController: PortfolioController,
  authMiddleware: any
): Router => {
  const router = Router();

  router.use(authMiddleware); // Todas las rutas requieren autenticación

  /**
   * @route GET /portfolio
   * @desc Obtiene el portafolio del usuario autenticado
   */
  router.get('/', portfolioController.getPortfolio);

  /**
   * @route POST /portfolio
   * @desc Agrega una criptomoneda al portafolio
   */
  router.post('/', portfolioController.addToPortfolio);

  /**
   * @route PUT /portfolio/:id
   * @desc Actualiza la cantidad de una criptomoneda en el portafolio
   */
  router.put('/:id', portfolioController.updatePortfolioItem);

  /**
   * @route DELETE /portfolio/:id
   * @desc Elimina una criptomoneda del portafolio
   */
  router.delete('/:id', portfolioController.removeFromPortfolio);

  return router;
};
