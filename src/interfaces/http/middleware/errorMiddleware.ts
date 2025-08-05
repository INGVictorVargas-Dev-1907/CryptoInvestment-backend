import { Request, Response, NextFunction } from 'express';

/**
 * Middleware global para manejo de errores en la aplicación.
 * Captura excepciones lanzadas en rutas o middlewares anteriores.
 * @param error - Objeto de error lanzado
 * @param req - Request original
 * @param res - Response para enviar el error
 * @param next - Siguiente middleware (no se usa aquí)
 */
export const errorMiddleware = (error: any, req: Request, res: Response, next: NextFunction) => {
  console.error('Error:', error);

  // Si el error tiene un mensaje conocido, se responde con 400
  if (error.message) {
    return res.status(400).json({ error: error.message });
  }

  // Si no se puede identificar el error, se responde con 500
  res.status(500).json({ error: 'Error interno del servidor' });
};