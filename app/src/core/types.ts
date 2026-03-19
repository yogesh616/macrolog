export type FoodUnit = 'g' | 'ml' | 'pcs';

export interface FoodItem {
  id: string;
  name: string;
  unit: FoodUnit;
  baseQuantity: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface LogEntry {
  id: string;
  foodId: string;
  timestamp: number;
  consumedQuantity: number;
}

export interface MacroTotals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}
