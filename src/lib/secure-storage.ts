import * as SecureStore from 'expo-secure-store';

/**
 * Keychain/Keystore-backed storage for sensitive values (auth session, etc.).
 * Implements the storage interface Supabase auth expects.
 *
 * SecureStore rejects very large values on some platforms (~2 KB on older iOS),
 * so values are split into chunks.
 */
const CHUNK = 1800;
const sanitize = (key: string) => key.replace(/[^A-Za-z0-9._-]/g, '_');

export const secureStorage = {
  async getItem(key: string): Promise<string | null> {
    const k = sanitize(key);
    const countRaw = await SecureStore.getItemAsync(`${k}__n`);
    if (countRaw == null) return SecureStore.getItemAsync(k);
    const count = Number(countRaw);
    const parts: string[] = [];
    for (let i = 0; i < count; i++) {
      const part = await SecureStore.getItemAsync(`${k}__${i}`);
      if (part == null) return null;
      parts.push(part);
    }
    return parts.join('');
  },
  async setItem(key: string, value: string): Promise<void> {
    const k = sanitize(key);
    await this.removeItem(key);
    if (value.length <= CHUNK) {
      await SecureStore.setItemAsync(k, value);
      return;
    }
    const count = Math.ceil(value.length / CHUNK);
    for (let i = 0; i < count; i++) {
      await SecureStore.setItemAsync(`${k}__${i}`, value.slice(i * CHUNK, (i + 1) * CHUNK));
    }
    await SecureStore.setItemAsync(`${k}__n`, String(count));
  },
  async removeItem(key: string): Promise<void> {
    const k = sanitize(key);
    const countRaw = await SecureStore.getItemAsync(`${k}__n`);
    if (countRaw != null) {
      const count = Number(countRaw);
      for (let i = 0; i < count; i++) await SecureStore.deleteItemAsync(`${k}__${i}`);
      await SecureStore.deleteItemAsync(`${k}__n`);
    }
    await SecureStore.deleteItemAsync(k);
  },
};
