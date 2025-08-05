import { AuthService } from '../../domain/services/AuthService'; // servicio de autenticacion
import { UserWithoutPassword } from '../../domain/entities/User'; // para proteger datos sensibles.


/**
 * Casos de uso relacionados con autenticación.
 * Encapsula la lógica de negocio y validaciones previas a delegar en el AuthService.
 */
export class AuthUseCases {
  constructor(private authService: AuthService) {}

  /**
   * Registra un nuevo usuario tras validar nombre, email y contraseña.
   * 
   * @param name - Nombre del usuario (mínimo 2 caracteres)
   * @param email - Email válido
   * @param password - Contraseña segura (mínimo 6 caracteres)
   * @returns Objeto con el usuario (sin contraseña) y el token JWT
   * @throws Error si alguna validación falla
   */
  async register(name: string, email: string, password: string): Promise<{ user: UserWithoutPassword; token: string }> {
    
    // Validación de nombre
    if (!name || name.trim().length < 2) {
      throw new Error('El nombre debe tener al menos 2 caracteres');
    }

    // Validación de email con regex
    if (!email || !this.isValidEmail(email)) {
      throw new Error('Email inválido');
    }

    // Validación de contraseña
    if (!password || password.length < 6) {
      throw new Error('La contraseña debe tener al menos 6 caracteres');
    }

    // Delegación al servicio de autenticación
    return this.authService.register(name.trim(), email.toLowerCase(), password);
  }

  /**
   * Inicia sesión con email y contraseña.
   * 
   * @param email - Email del usuario
   * @param password - Contraseña del usuario
   * @returns Objeto con el usuario (sin contraseña) y el token JWT
   * @throws Error si faltan credenciales
   */
  async login(email: string, password: string): Promise<{ user: UserWithoutPassword; token: string }> {
    // Validación que los campos correo y contraseña no esten vacios
    if (!email || !password) {
      throw new Error('Email y contraseña son requeridos');
    }

    return this.authService.login(email.toLowerCase(), password);
  }

  /**
   * Valida un token JWT y retorna el usuario si es válido.
   * 
   * @param token - Token JWT a validar
   * @returns Usuario sin contraseña si el token es válido, o null si no lo es
   */
  async validateToken(token: string): Promise<UserWithoutPassword | null> {
    // si el token esta vacío → retorna null
    if (!token) {
      return null;
    }

    // si el token es válido → retornar  el token con los datos delusuario
    return this.authService.validateToken(token);
  }

  /**
   * Valida formato de email usando expresión regular.
   * 
   * @param email - Email a validar
   * @returns true si el email tiene formato válido
   */
  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}