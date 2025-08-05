import { Request, Response } from 'express';
import { PortfolioUseCases } from '../../../application/usecases/PortfolioUseCases';

/**
 * Extiende Request para incluir el usuario autenticado.
 */
interface AuthenticatedRequest extends Request {
  user?: any;
}

/**
 * Controlador HTTP para operaciones sobre el portafolio del usuario.
 * Requiere autenticación previa para todas las rutas.
 */
export class PortfolioController {
  constructor(private portfolioUseCases: PortfolioUseCases) {}

  /**
   * Obtiene el portafolio completo del usuario autenticado.
   * @route GET /portfolio
   * @returns 200 con arreglo de activos o 500 si falla la consulta
   */
  getPortfolio = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const userId = req.user.id;
      const result = await this.portfolioUseCases.getPortfolio(userId);
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  };

  /**
   * Agrega un nuevo activo al portafolio del usuario.
   * @route POST /portfolio
   * @body symbol - Símbolo de la criptomoneda
   * @body amount - Cantidad (por defecto 1)
   * @returns 201 con el nuevo ítem o 400 si la entrada es inválida
   */
  addToPortfolio = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const userId = req.user.id;
      const { symbol, amount = 1 } = req.body;
      const result = await this.portfolioUseCases.addToPortfolio(userId, symbol, amount);
      res.status(201).json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  /**
   * Actualiza la cantidad de un ítem del portafolio.
   * @route PUT /portfolio/:id
   * @param id - ID del ítem
   * @body amount - Nueva cantidad
   * @returns 200 con el ítem actualizado o 404 si no existe
   */
  updatePortfolioItem = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { amount } = req.body;
      const result = await this.portfolioUseCases.updatePortfolioItem(parseInt(id), amount);
      
      if (!result) {
        res.status(404).json({ error: 'Item de portfolio no encontrado' });
        return;
      }
      
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  /**
   * Elimina un ítem del portafolio.
   * @route DELETE /portfolio/:id
   * @param id - ID del ítem
   * @returns 204 si se elimina correctamente o 404 si no existe
   */
  removeFromPortfolio = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const success = await this.portfolioUseCases.removeFromPortfolio(parseInt(id));
      
      if (!success) {
        res.status(404).json({ error: 'Item de portfolio no encontrado' });
        return;
      }
      
      res.status(204).send();
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };
}