import { Portfolio } from '../entities/Portfolio';

/**
 * Contrato para el repositorio de portafolios de criptomonedas.
 * Define operaciones CRUD para gestionar las criptos que posee cada usuario.
 */
export interface PortfolioRepository {

  /**
   * Crea una nueva entrada en el portafolio del usuario.
   * @param portfolio - Datos del portafolio sin `id` ni `createdAt`
   * @returns El portafolio creado con `id` y `createdAt` asignados
   */
  create(portfolio: Omit<Portfolio, 'id' | 'createdAt'>): Promise<Portfolio>;

  /**
   * Obtiene todas las criptomonedas del portafolio de un usuario.
   * @param userId - ID del usuario
   * @returns Arreglo de entradas del portafolio
   */
  findByUserId(userId: number): Promise<Portfolio[]>;

  /**
   * Busca una criptomoneda específica en el portafolio de un usuario.
   * @param userId - ID del usuario
   * @param symbol - Símbolo de la criptomoneda (ej. "BTC")
   * @returns Entrada del portafolio si existe, o `null` si no se encuentra
   */
  findByUserIdAndSymbol(userId: number, symbol: string): Promise<Portfolio | null>;

  /**
   * Actualiza una entrada del portafolio.
   * @param id - ID del registro a actualizar
   * @param portfolio - Campos a modificar (parcial)
   * @returns Portafolio actualizado o `null` si no se encontró
   */
  update(id: number, portfolio: Partial<Portfolio>): Promise<Portfolio | null>;

  /**
   * Elimina una entrada del portafolio.
   * @param id - ID del registro a eliminar
   * @returns `true` si se eliminó correctamente, `false` si no existía
   */
  delete(id: number): Promise<boolean>;
}