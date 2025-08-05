/**
 * Representa una criptomoneda con sus datos de mercado en USD.
 * Se usa para mostrar información actualizada en el portafolio y en la vista general.
 */
export interface Cryptocurrency {
  id: number;
  name: string;
  symbol: string;
  slug: string;
  quote: {
    USD: {
      price: number;
      percent_change_1h: number;
      percent_change_24h: number;
      percent_change_7d: number;
      volume_24h: number;
      market_cap: number;
      last_updated: string;
    };
  };
}

/**
 * Representa un punto en el historial de precios de una criptomoneda.
 * Se usa para graficar, tendencias y análisis temporal.
 */
export interface PriceHistory {
  id?: number;
  symbol: string;
  price: number;
  timestamp: Date;
}