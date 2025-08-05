import { pool } from '../../config/database';
import { Portfolio } from '../../domain/entities/Portfolio';
import { PortfolioRepository } from '../../domain/repositories/PortfolioRepository';

/**
 * Implementación MySQL del repositorio de portafolios.
 * Maneja la persistencia y consulta de criptomonedas asociadas a cada usuario.
 */
export class MySQLPortfolioRepository implements PortfolioRepository {

  /**
   * Crea una nueva entrada en el portafolio del usuario.
   * @param portfolio - Datos del portafolio sin `id` ni `createdAt`
   * @returns Registro completo recién creado
   */
  async create(portfolio: Omit<Portfolio, 'id' | 'createdAt'>): Promise<Portfolio> {
    const connection = await pool.getConnection();
    
    try {
      const [result]: any = await connection.execute(
        'INSERT INTO portfolio (user_id, symbol, amount) VALUES (?, ?, ?)',
        [portfolio.userId, portfolio.symbol, portfolio.amount]
      );
      
      const [rows]: any = await connection.execute(
        'SELECT * FROM portfolio WHERE id = ?',
        [result.insertId]
      );
      
      return rows[0];
    } finally {
      connection.release();
    }
  }

  /**
   * Obtiene todas las criptomonedas del portafolio de un usuario.
   * Ordena por fecha de creación descendente.
   * @param userId - ID del usuario
   * @returns Arreglo de entradas del portafolio
   */
  async findByUserId(userId: number): Promise<Portfolio[]> {
    const connection = await pool.getConnection();
    
    try {
      const [rows]: any = await connection.execute(
        'SELECT * FROM portfolio WHERE user_id = ? ORDER BY created_at DESC',
        [userId]
      );
      
      return rows;
    } finally {
      connection.release();
    }
  }

  /**
   * Busca una criptomoneda específica en el portafolio de un usuario.
   * @param userId - ID del usuario
   * @param symbol - Símbolo de la criptomoneda (ej. "BTC")
   * @returns Entrada del portafolio si existe, o `null` si no se encuentra
   */
  async findByUserIdAndSymbol(userId: number, symbol: string): Promise<Portfolio | null> {
    const connection = await pool.getConnection();
    
    try {
      const [rows]: any = await connection.execute(
        'SELECT * FROM portfolio WHERE user_id = ? AND symbol = ?',
        [userId, symbol]
      );
      
      return rows.length > 0 ? rows[0] : null;
    } finally {
      connection.release();
    }
  }

  /**
   * Actualiza una entrada del portafolio.
   * Solo permite modificar campos definidos (ej. `amount`).
   * @param id - ID del registro a actualizar
   * @param portfolio - Campos a modificar (parcial)
   * @returns Registro actualizado o `null` si no se encontró
   */
  async update(id: number, portfolio: Partial<Portfolio>): Promise<Portfolio | null> {
    const connection = await pool.getConnection();
    
    try {
      const fields = [];
      const values = [];
      
      if (portfolio.amount !== undefined) {
        fields.push('amount = ?');
        values.push(portfolio.amount);
      }
      
      // Si no hay campos a actualizar, solo se retorna el registro actual
      if (fields.length === 0) {
        const [rows]: any = await connection.execute(
          'SELECT * FROM portfolio WHERE id = ?',
          [id]
        );
        return rows.length > 0 ? rows[0] : null;
      }
      
      values.push(id);
      
      await connection.execute(
        `UPDATE portfolio SET ${fields.join(', ')} WHERE id = ?`,
        values
      );
      
      const [rows]: any = await connection.execute(
        'SELECT * FROM portfolio WHERE id = ?',
        [id]
      );
      
      return rows.length > 0 ? rows[0] : null;
    } finally {
      connection.release();
    }
  }

  /**
   * Elimina una entrada del portafolio.
   * @param id - ID del registro a eliminar
   * @returns `true` si se eliminó correctamente, `false` si no existía
   */
  async delete(id: number): Promise<boolean> {
    const connection = await pool.getConnection();
    
    try {
      const [result]: any = await connection.execute(
        'DELETE FROM portfolio WHERE id = ?',
        [id]
      );
      
      return result.affectedRows > 0;
    } finally {
      connection.release();
    }
  }
}