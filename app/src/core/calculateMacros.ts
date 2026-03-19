import type { FoodItem, MacroTotals } from './types';

/**
 * Calculates macros for a given food item scaled to the consumed quantity.
 * All values are proportionally scaled: (consumedQuantity / baseQuantity) * nutrient.
 * Returns zero totals if baseQuantity is 0 to avoid division by zero.
 */
export function calculateEntryMacros(
  food: FoodItem,
  consumedQuantity: number,
): MacroTotals {
  if (food.baseQuantity === 0) {
    return { calories: 0, protein: 0, carbs: 0, fat: 0 };
  }

  const ratio = consumedQuantity / food.baseQuantity;

  return {
    calories: food.calories * ratio,
    protein: food.protein * ratio,
    carbs: food.carbs * ratio,
    fat: food.fat * ratio,
  };
}
