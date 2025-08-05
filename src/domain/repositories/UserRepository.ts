import { User, UserWithoutPassword } from '../entities/User';

/**
 * Contrato para el repositorio de usuarios.
 * Define operaciones CRUD y de búsqueda, con control sobre la exposición de datos sensibles.
 */
export interface UserRepository {

  /**
   * Crea un nuevo usuario en el sistema.
   * @param user - Datos del usuario sin `id`, `createdAt` ni `updatedAt`
   * @returns Usuario creado sin incluir la contraseña
   */
  create(user: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<UserWithoutPassword>;

  /**
   * Busca un usuario por su correo electrónico.
   * Se usa principalmente para autenticación.
   * @param email - Correo del usuario
   * @returns Usuario completo (incluye contraseña) o `null` si no existe
   */
  findByEmail(email: string): Promise<User | null>;

  /**
   * Busca un usuario por su ID.
   * @param id - ID del usuario
   * @returns Usuario sin contraseña o `null` si no existe
   */
  findById(id: number): Promise<UserWithoutPassword | null>;

  /**
   * Actualiza los datos de un usuario.
   * @param id - ID del usuario a actualizar
   * @param user - Campos a modificar (parcial)
   * @returns Usuario actualizado sin contraseña o `null` si no se encontró
   */
  update(id: number, user: Partial<User>): Promise<UserWithoutPassword | null>;

  /**
   * Elimina un usuario del sistema.
   * @param id - ID del usuario a eliminar
   * @returns `true` si se eliminó correctamente, `false` si no existía
   */
  delete(id: number): Promise<boolean>;
}