import { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  Pressable,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';

import { MockFoodRepository } from './src/data/MockFoodRepository';
import { calculateEntryMacros } from './src/core/calculateMacros';
import { useMacroStore } from './src/store/useMacroStore';
import type { FoodItem, MacroTotals } from './src/core/types';

// ---------------------------------------------------------------------------
// Repository — single instance; swap to ApiRepository in Phase 2 here only
// ---------------------------------------------------------------------------
const foodRepo = new MockFoodRepository();

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function fmt(n: number): string {
  return n.toFixed(1);
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------
interface FoodRowProps {
  item: FoodItem;
  onPress: (food: FoodItem) => void;
}

function FoodRow({ item, onPress }: FoodRowProps) {
  return (
    <Pressable
      onPress={() => onPress(item)}
      className="flex-row items-center justify-between px-4 py-3 border-b border-zinc-800 active:bg-zinc-800"
    >
      <View className="flex-1">
        <Text className="text-zinc-100 font-medium text-sm">{item.name}</Text>
        <Text className="text-zinc-500 text-xs mt-0.5">
          per {item.baseQuantity} {item.unit} · {item.calories} kcal
        </Text>
      </View>
      <Text className="text-emerald-400 text-xs font-semibold ml-3">
        P {item.protein}g
      </Text>
    </Pressable>
  );
}

interface MacroPreviewProps {
  totals: MacroTotals;
}

function MacroPreview({ totals }: MacroPreviewProps) {
  return (
    <View className="flex-row justify-between bg-zinc-800 rounded-xl px-4 py-3 mx-4 mb-4">
      {[
        { label: 'Calories', value: fmt(totals.calories), unit: 'kcal' },
        { label: 'Protein', value: fmt(totals.protein), unit: 'g' },
        { label: 'Carbs', value: fmt(totals.carbs), unit: 'g' },
        { label: 'Fat', value: fmt(totals.fat), unit: 'g' },
      ].map(({ label, value, unit }) => (
        <View key={label} className="items-center">
          <Text className="text-zinc-400 text-xs mb-0.5">{label}</Text>
          <Text className="text-zinc-100 font-bold text-base">{value}</Text>
          <Text className="text-zinc-500 text-xs">{unit}</Text>
        </View>
      ))}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------
export default function LogScreen() {
  const router = useRouter();
  const addLog = useMacroStore((s) => s.addLog);

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<FoodItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [quantityText, setQuantityText] = useState('');
  const [preview, setPreview] = useState<MacroTotals | null>(null);

  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Debounced search
  useEffect(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);

    // Only search if no food is selected yet
    if (selectedFood) return;

    debounceTimer.current = setTimeout(async () => {
      setIsSearching(true);
      try {
        const foods = await foodRepo.searchFoods(query);
        setResults(foods);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [query, selectedFood]);

  // Live macro preview
  useEffect(() => {
    if (!selectedFood) {
      setPreview(null);
      return;
    }
    const qty = parseFloat(quantityText);
    if (!isNaN(qty) && qty > 0) {
      setPreview(calculateEntryMacros(selectedFood, qty));
    } else {
      setPreview(calculateEntryMacros(selectedFood, 0));
    }
  }, [selectedFood, quantityText]);

  const handleSelectFood = useCallback((food: FoodItem) => {
    setSelectedFood(food);
    setQuantityText(String(food.baseQuantity));
  }, []);

  const handleClearSelection = useCallback(() => {
    setSelectedFood(null);
    setQuantityText('');
    setPreview(null);
  }, []);

  const handleAdd = useCallback(() => {
    if (!selectedFood) return;
    const qty = parseFloat(quantityText);
    if (isNaN(qty) || qty <= 0) return;

    addLog(todayKey(), {
      id: uuidv4(),
      foodId: selectedFood.id,
      timestamp: Date.now(),
      consumedQuantity: qty,
    });

    router.back();
  }, [selectedFood, quantityText, addLog, router]);

  const canAdd =
    selectedFood !== null &&
    !isNaN(parseFloat(quantityText)) &&
    parseFloat(quantityText) > 0;

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------
  return (
    <KeyboardAvoidingView
      className="flex-1 bg-zinc-950"
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Search / Food name header */}
      <View className="px-4 pt-4 pb-3 border-b border-zinc-800">
        {selectedFood ? (
          <View className="flex-row items-center justify-between">
            <Text className="text-zinc-100 font-semibold text-base flex-1" numberOfLines={1}>
              {selectedFood.name}
            </Text>
            <Pressable onPress={handleClearSelection} className="ml-3 px-3 py-1 rounded-lg bg-zinc-700">
              <Text className="text-zinc-300 text-xs">Change</Text>
            </Pressable>
          </View>
        ) : (
          <View className="flex-row items-center bg-zinc-800 rounded-xl px-3 py-2">
            <Text className="text-zinc-500 mr-2">🔍</Text>
            <TextInput
              className="flex-1 text-zinc-100 text-sm"
              placeholder="Search foods…"
              placeholderTextColor="#71717a"
              value={query}
              onChangeText={setQuery}
              autoFocus
              returnKeyType="search"
            />
            {isSearching && (
              <ActivityIndicator size="small" color="#10b981" />
            )}
          </View>
        )}
      </View>

      {/* Quantity input (shown only after food is selected) */}
      {selectedFood && (
        <View className="px-4 py-4 border-b border-zinc-800">
          <Text className="text-zinc-400 text-xs mb-2 uppercase tracking-widest">
            Quantity ({selectedFood.unit})
          </Text>
          <TextInput
            className="bg-zinc-800 text-zinc-100 text-2xl font-bold rounded-xl px-4 py-3 text-center"
            keyboardType="numeric"
            value={quantityText}
            onChangeText={setQuantityText}
            selectTextOnFocus
          />
        </View>
      )}

      {/* Macro preview */}
      {preview && (
        <View className="pt-4">
          <Text className="text-zinc-500 text-xs uppercase tracking-widest px-4 mb-2">
            Macro Preview
          </Text>
          <MacroPreview totals={preview} />
        </View>
      )}

      {/* Food list (shown only when no food selected) */}
      {!selectedFood && (
        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <FoodRow item={item} onPress={handleSelectFood} />
          )}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            !isSearching ? (
              <Text className="text-zinc-600 text-center mt-12 text-sm">
                {query.length > 0 ? 'No foods found.' : 'Start typing to search…'}
              </Text>
            ) : null
          }
        />
      )}

      {/* Add button */}
      {selectedFood && (
        <View className="px-4 pb-8 pt-4 mt-auto">
          <Pressable
            onPress={handleAdd}
            disabled={!canAdd}
            className={`py-4 rounded-2xl items-center ${canAdd ? 'bg-emerald-500 active:bg-emerald-600' : 'bg-zinc-700'}`}
          >
            <Text className={`font-semibold text-base ${canAdd ? 'text-white' : 'text-zinc-500'}`}>
              Add to Today
            </Text>
          </Pressable>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}
