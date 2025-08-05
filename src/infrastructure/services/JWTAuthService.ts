import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, UserWithoutPassword } from '../../domain/entities/User';
import { AuthService } from '../../domain/services/AuthService';
import { UserRepository } from '../../domain/repositories/UserRepository';
import { SignOptions } from 'jsonwebtoken';

/**
 * Servicio de autenticación basado en JWT.
 * Maneja registro, login, validación de token y hashing de contraseñas.
 */
export class JWTAuthService implements AuthService {
  constructor(
    private userRepository: UserRepository,
    private jwtSecret: jwt.Secret,
    private jwtExpiresIn: string = '24h'
  ) {}

  /**
   * Registra un nuevo usuario y retorna su token JWT.
   * @param name - Nombre del usuario
   * @param email - Correo electrónico
   * @param password - Contraseña en texto plano
   * @returns Usuario sin contraseña + token JWT
   * @throws Error si el usuario ya existe
   */
  async register(name: string, email: string, password: string): Promise<{ user: UserWithoutPassword; token: string }> {
    // Verificar si el usuario ya existe
    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      throw new Error('El usuario ya existe');
    }

    // Hash de la contraseña
    const hashedPassword = await this.hashPassword(password);

    // Crear usuario
    const user = await this.userRepository.create({
      name,
      email,
      password: hashedPassword
    });

    // Generar token
    const token = this.generateToken(user);

    return { user, token };
  }

  /**
   * Inicia sesión con email y contraseña.
   * @param email - Correo electrónico
   * @param password - Contraseña en texto plano
   * @returns Usuario sin contraseña + token JWT
   * @throws Error si las credenciales son inválidas
   */
  async login(email: string, password: string): Promise<{ user: UserWithoutPassword; token: string }> {
    // Buscar usuario
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new Error('Credenciales inválidas');
    }

    // Verificar contraseña
    const isValidPassword = await this.comparePassword(password, user.password);
    if (!isValidPassword) {
      throw new Error('Credenciales inválidas');
    }

    // Crear objeto usuario sin contraseña
    const userWithoutPassword: UserWithoutPassword = {
      id: user.id!,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };

    // Generar token
    const token = this.generateToken(userWithoutPassword);

    return { user: userWithoutPassword, token };
  }

  /**
   * Valida un token JWT y retorna el usuario asociado.
   * @param token - Token JWT
   * @returns Usuario sin contraseña o null si el token es inválido
   */
  async validateToken(token: string): Promise<UserWithoutPassword | null> {
    try {
      const decoded = jwt.verify(token, this.jwtSecret) as any;
      const user = await this.userRepository.findById(decoded.id);
      return user;
    } catch (error) {
      return null;
    }
  }

  /**
   * Hashea una contraseña usando bcrypt.
   * @param password - Contraseña en texto plano
   * @returns Contraseña hasheada
   */
  async hashPassword(password: string): Promise<string> {
    const saltRounds = 12;
    return bcrypt.hash(password, saltRounds);
  }

  /**
   * Compara una contraseña en texto plano con su hash.
   * @param password - Contraseña en texto plano
   * @param hashedPassword - Contraseña hasheada
   * @returns true si coinciden, false si no
   */
  async comparePassword(password: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword);
  }

  /**
   * Genera un token JWT para el usuario.
   * @param user - Usuario sin contraseña
   * @returns Token JWT firmado
   */
  generateToken(user: UserWithoutPassword): string {
    const options: SignOptions = {
      expiresIn: this.jwtExpiresIn as SignOptions['expiresIn']
    };

    return jwt.sign(
      { id: user.id, email: user.email },
      this.jwtSecret,
      options
    );
  }
}