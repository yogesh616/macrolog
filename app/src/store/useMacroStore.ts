import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { MMKV } from 'react-native-mmkv';
import type { StateStorage } from 'zustand/middleware';
import type { LogEntry } from '../core/types';

// ---------------------------------------------------------------------------
// MMKV storage adapter for Zustand persist middleware
// ---------------------------------------------------------------------------
const mmkv = new MMKV({ id: 'macro-log-store' });

const mmkvStorage: StateStorage = {
  getItem: (name: string): string | null => {
    const value = mmkv.getString(name);
    return value ?? null;
  },
  setItem: (name: string, value: string): void => {
    mmkv.set(name, value);
  },
  removeItem: (name: string): void => {
    mmkv.delete(name);
  },
};

// ---------------------------------------------------------------------------
// Store shape
// ---------------------------------------------------------------------------
interface MacroStoreState {
  /** Keyed by YYYY-MM-DD. Each value is the ordered list of log entries. */
  dailyLogs: Record<string, LogEntry[]>;
  addLog: (dateKey: string, entry: LogEntry) => void;
  removeLog: (dateKey: string, entryId: string) => void;
}

// ---------------------------------------------------------------------------
// Store implementation
// ---------------------------------------------------------------------------
export const useMacroStore = create<MacroStoreState>()(
  persist(
    (set) => ({
      dailyLogs: {},

      addLog: (dateKey, entry) =>
        set((state) => {
          const existing = state.dailyLogs[dateKey] ?? [];
          return {
            dailyLogs: {
              ...state.dailyLogs,
              [dateKey]: [...existing, entry],
            },
          };
        }),

      removeLog: (dateKey, entryId) =>
        set((state) => {
          const existing = state.dailyLogs[dateKey] ?? [];
          return {
            dailyLogs: {
              ...state.dailyLogs,
              [dateKey]: existing.filter((e) => e.id !== entryId),
            },
          };
        }),
    }),
    {
      name: 'macro-log-store',
      storage: createJSONStorage(() => mmkvStorage),
    },
  ),
);
