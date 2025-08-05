/**
 * Representa un usuario registrado en el sistema.
 * Se usa internamente para autenticación, gestión de portafolio y relaciones con otros modelos.
 */
export interface User {
  id?: number;
  name: string;
  email: string;
  password: string;
  createdAt?: Date;
  updatedAt?: Date;
}

/**
 * Representa un usuario sin incluir la contraseña.
 * Se usa en respuestas públicas o autenticadas donde no debe exponerse información sensible.
 */
export interface UserWithoutPassword {
  id: number;
  name: string;
  email: string;
  createdAt?: Date;
  updatedAt?: Date;
}