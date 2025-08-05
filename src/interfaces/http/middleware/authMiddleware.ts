import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../../../domain/services/AuthService';

/**
 * Extiende Request para incluir el usuario autenticado.
 */
interface AuthenticatedRequest extends Request {
  user?: any;
}

/**
 * Crea un middleware de autenticación basado en JWT.
 * Valida el token y adjunta el usuario al objeto `req`.
 * @param authService - Servicio de autenticación con lógica de validación de token
 * @returns Middleware Express que protege rutas privadas
 */
export const createAuthMiddleware = (authService: AuthService) => {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const authHeader = req.headers.authorization;
      
      // Verifica que el header Authorization esté presente y tenga formato Bearer
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Token no proporcionado' });
      }

      const token = authHeader.substring(7); // Extrae el token sin "Bearer "
      const user = await authService.validateToken(token); // Valida el token
      
      if (!user) {
        return res.status(401).json({ error: 'Token inválido' });
      }

      req.user = user; // Adjunta el usuario ala solicitud
      next(); // Continúa con la siguiente función
    } catch (error) {
      res.status(401).json({ error: 'Token inválido' });
    }
  };
};