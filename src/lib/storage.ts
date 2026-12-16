import Storage from 'expo-sqlite/kv-store';
import { createJSONStorage, type StateStorage } from 'zustand/middleware';

/**
 * Durable key-value storage backed by SQLite (works offline, survives restarts).
 * Used for non-sensitive app state. Sensitive values (auth tokens) go to
 * `secureStorage` in ./secure-storage.ts instead.
 */
const kvStorage: StateStorage = {
  getItem: (key) => Storage.getItem(key),
  setItem: (key, value) => Storage.setItem(key, value),
  removeItem: (key) => Storage.removeItem(key),
};

export const persistStorage = createJSONStorage(() => kvStorage);
