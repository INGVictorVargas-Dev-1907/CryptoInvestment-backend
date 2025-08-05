import { User, UserWithoutPassword } from '../entities/User';

/**
 * Contrato para el servicio de autenticación.
 * Define operaciones para registro, login, validación de tokens y manejo seguro de contraseñas.
 */
export interface AuthService {

  /**
   * Registra un nuevo usuario en el sistema.
   * @param name - Nombre del usuario
   * @param email - Correo electrónico único
   * @param password - Contraseña en texto plano (será encriptada)
   * @returns Usuario sin contraseña y token JWT para autenticación
   */
  register(name: string, email: string, password: string): Promise<{ user: UserWithoutPassword; token: string }>;

  /**
   * Autentica a un usuario con email y contraseña.
   * @param email - Correo electrónico del usuario
   * @param password - Contraseña en texto plano
   * @returns Usuario sin contraseña y token JWT si las credenciales son válidas
   */
  login(email: string, password: string): Promise<{ user: UserWithoutPassword; token: string }>;

  /**
   * Valida un token JWT y devuelve el usuario correspondiente si es válido.
   * @param token - Token JWT a validar
   * @returns Usuario sin contraseña o `null` si el token es inválido o expirado
   */
  validateToken(token: string): Promise<UserWithoutPassword | null>;

  /**
   * Encripta una contraseña usando un algoritmo seguro (ej. bcrypt).
   * @param password - Contraseña en texto plano
   * @returns Contraseña encriptada
   */
  hashPassword(password: string): Promise<string>;

  /**
   * Compara una contraseña en texto plano con una encriptada.
   * @param password - Contraseña en texto plano
   * @param hashedPassword - Contraseña encriptada
   * @returns `true` si coinciden, `false` si no
   */
  comparePassword(password: string, hashedPassword: string): Promise<boolean>;

  /**
   * Genera un token JWT para un usuario autenticado.
   * @param user - Usuario sin contraseña
   * @returns Token JWT firmado
   */
  generateToken(user: UserWithoutPassword): string;
}