/**
 * Representa una entrada en el portafolio de un usuario.
 * Se usa para registrar la cantidad de una criptomoneda que posee un usuario.
 */
export interface Portfolio {
  id?: number;
  userId: number;
  symbol: string;
  amount: number;
  createdAt?: Date;
}