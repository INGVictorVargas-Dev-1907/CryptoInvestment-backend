import { Request, Response } from 'express';
import { AuthUseCases } from '../../../application/usecases/AuthUseCases';

/**
 * Controlador HTTP para autenticación.
 * Expone endpoints para registro y login, delegando la lógica a los casos de uso.
 */
export class AuthController {
  constructor(private authUseCases: AuthUseCases) {}

  /**
   * Endpoint para registrar un nuevo usuario.
   * @route POST /auth/register
   * @body name, email, password
   * @returns 201 con usuario y token, o 400 si hay error de validación
   */
  register = async (req: Request, res: Response): Promise<void> => {
    try {
      const { name, email, password } = req.body;
      const result = await this.authUseCases.register(name, email, password);
      res.status(201).json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  /**
   * Endpoint para iniciar sesión.
   * @route POST /auth/login
   * @body email, password
   * @returns 200 con usuario y token, o 401 si las credenciales son inválidas
   */
  login = async (req: Request, res: Response): Promise<void> => {
    try {
      const { email, password } = req.body;
      const result = await this.authUseCases.login(email, password);
      res.json(result);
    } catch (error: any) {
      res.status(401).json({ error: error.message });
    }
  };
}