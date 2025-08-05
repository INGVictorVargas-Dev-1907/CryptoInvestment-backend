import { pool } from '../../config/database';
import { User, UserWithoutPassword } from '../../domain/entities/User';
import { UserRepository } from '../../domain/repositories/UserRepository';

/**
 * Implementación MySQL del repositorio de usuarios.
 * Maneja la persistencia, consulta y actualización de usuarios, protegiendo datos sensibles como contraseñas.
 */
export class MySQLUserRepository implements UserRepository {

  /**
   * Crea un nuevo usuario en la base de datos.
   * @param user - Datos del usuario sin `id`, `createdAt` ni `updatedAt`
   * @returns Usuario creado sin incluir la contraseña
   */
  async create(user: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<UserWithoutPassword> {
    const connection = await pool.getConnection();
    
    try {
      const [result]: any = await connection.execute(
        'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
        [user.name, user.email, user.password]
      );
      
      const [rows]: any = await connection.execute(
        'SELECT id, name, email, created_at, updated_at FROM users WHERE id = ?',
        [result.insertId]
      );
      
      return rows[0];
    } finally {
      connection.release();
    }
  }

  /**
   * Busca un usuario por su correo electrónico.
   * Se usa principalmente para autenticación.
   * @param email - Correo electrónico del usuario
   * @returns Usuario completo (incluye contraseña) o `null` si no existe
   */
  async findByEmail(email: string): Promise<User | null> {
    const connection = await pool.getConnection();
    
    try {
      const [rows]: any = await connection.execute(
        'SELECT * FROM users WHERE email = ?',
        [email]
      );
      
      return rows.length > 0 ? rows[0] : null;
    } finally {
      connection.release();
    }
  }

  /**
   * Busca un usuario por su ID.
   * Retorna solo los campos públicos (sin contraseña).
   * @param id - ID del usuario
   * @returns Usuario sin contraseña o `null` si no existe
   */
  async findById(id: number): Promise<UserWithoutPassword | null> {
    const connection = await pool.getConnection();
    
    try {
      const [rows]: any = await connection.execute(
        'SELECT id, name, email, created_at, updated_at FROM users WHERE id = ?',
        [id]
      );
      
      return rows.length > 0 ? rows[0] : null;
    } finally {
      connection.release();
    }
  }

  /**
   * Actualiza los datos de un usuario.
   * Permite modificar nombre, email y contraseña.
   * @param id - ID del usuario a actualizar
   * @param user - Campos a modificar (parcial)
   * @returns Usuario actualizado sin contraseña o `null` si no se encontró
   */
  async update(id: number, user: Partial<User>): Promise<UserWithoutPassword | null> {
    const connection = await pool.getConnection();
    
    try {
      const fields = [];
      const values = [];
      
      if (user.name) {
        fields.push('name = ?');
        values.push(user.name);
      }
      
      if (user.email) {
        fields.push('email = ?');
        values.push(user.email);
      }
      
      if (user.password) {
        fields.push('password = ?');
        values.push(user.password);
      }
      
      // Si no hay campos a actualizar, retorna el usuario actual
      if (fields.length === 0) {
        return this.findById(id);
      }
      
      values.push(id);
      
      await connection.execute(
        `UPDATE users SET ${fields.join(', ')} WHERE id = ?`,
        values
      );
      
      return this.findById(id);
    } finally {
      connection.release();
    }
  }

  /**
   * Elimina un usuario de la base de datos.
   * @param id - ID del usuario a eliminar
   * @returns `true` si se eliminó correctamente, `false` si no existía
   */
  async delete(id: number): Promise<boolean> {
    const connection = await pool.getConnection();
    
    try {
      const [result]: any = await connection.execute(
        'DELETE FROM users WHERE id = ?',
        [id]
      );
      
      return result.affectedRows > 0;
    } finally {
      connection.release();
    }
  }
}