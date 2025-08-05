import { PortfolioRepository } from '../../domain/repositories/PortfolioRepository';
import { Portfolio } from '../../domain/entities/Portfolio';

/**
 * Casos de uso relacionados con el portafolio de criptomonedas.
 * Encapsula validaciones y delega en el repositorio de portafolio.
 */
export class PortfolioUseCases {
  constructor(private portfolioRepository: PortfolioRepository) {}

  /**
   * Agrega una criptomoneda al portafolio del usuario.
   * 
   * @param userId - ID del usuario propietario del portafolio
   * @param symbol - Símbolo de la criptomoneda (ej. BTC)
   * @param amount - Cantidad a agregar (por defecto 1)
   * @returns El nuevo item del portafolio creado
   * @throws Error si el símbolo es inválido, la cantidad es ≤ 0 o ya existe en el portafolio
   */
  async addToPortfolio(userId: number, symbol: string, amount: number = 1): Promise<Portfolio> {
    if (!symbol || symbol.trim().length === 0) {
      throw new Error('El símbolo es requerido');
    }

    if (amount <= 0) {
      throw new Error('La cantidad debe ser mayor a 0');
    }

    // Verificar si ya existe en el portfolio
    const existing = await this.portfolioRepository.findByUserIdAndSymbol(userId, symbol.toUpperCase());
    if (existing) {
      throw new Error('Esta criptomoneda ya está en tu portfolio');
    }

    return this.portfolioRepository.create({
      userId,
      symbol: symbol.toUpperCase(),
      amount
    });
  }

  /**
   * Obtiene el portafolio completo de un usuario.
   * 
   * @param userId - ID del usuario
   * @returns Lista de criptomonedas en el portafolio
   */
  async getPortfolio(userId: number): Promise<Portfolio[]> {
    return this.portfolioRepository.findByUserId(userId);
  }

  /**
   * Actualiza la cantidad de una criptomoneda en el portafolio.
   * 
   * @param id - ID del item en el portafolio
   * @param amount - Nueva cantidad
   * @returns El item actualizado o null si no existe
   * @throws Error si la cantidad es ≤ 0
   */
  async updatePortfolioItem(id: number, amount: number): Promise<Portfolio | null> {
    if (amount <= 0) {
      throw new Error('La cantidad debe ser mayor a 0');
    }

    return this.portfolioRepository.update(id, { amount });
  }

  /**
   * Elimina una criptomoneda del portafolio.
   * 
   * @param id - ID del item en el portafolio
   * @returns true si se eliminó correctamente, false si no existía
   */
  async removeFromPortfolio(id: number): Promise<boolean> {
    return this.portfolioRepository.delete(id);
  }
}