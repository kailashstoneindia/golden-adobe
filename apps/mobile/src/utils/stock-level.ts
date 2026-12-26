import { APP_CONSTANTS } from '../constants';

export type StockLevel = 'available' | 'low' | 'unavailable';

export const STOCK_LEVEL_LABELS: Record<StockLevel, string> = {
  available: 'Available',
  low: 'Low in stock',
  unavailable: 'Not available',
};

/**
 * What a customer is told about stock: never the exact count (client testing
 * feedback), only a level. A listing with no count on record but marked in
 * stock reads as available.
 */
export function toStockLevel(inStock: boolean, quantityAvailable: number | null): StockLevel {
  if (!inStock || (quantityAvailable !== null && quantityAvailable <= 0)) {
    return 'unavailable';
  }
  if (quantityAvailable !== null && quantityAvailable <= APP_CONSTANTS.lowStockThreshold) {
    return 'low';
  }
  return 'available';
}
