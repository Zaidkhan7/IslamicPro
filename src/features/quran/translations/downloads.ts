import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { persistStorage } from '@/lib/storage';

import type { CatalogueEntry } from './catalogue';
import { deleteDownloaded, fetchTranslation } from './storage';

export interface Downloaded {
  key: string;
  language: string;
  translator: string;
  version: string;
  rtl: boolean;
  missing: number;
}

interface DownloadsState {
  /** Translations kept on this phone, by QuranEnc key. */
  downloaded: Record<string, Downloaded>;
  /** Downloads under way, by key: how far, from 0 to 1. */
  progress: Record<string, number>;
  /** Keys whose last download failed. */
  failed: Record<string, boolean>;
}

export const useDownloads = create<DownloadsState>()(
  persist((): DownloadsState => ({ downloaded: {}, progress: {}, failed: {} }), {
    name: 'quran-translations',
    storage: persistStorage,
    version: 1,
    partialize: (s) => ({ downloaded: s.downloaded }) as DownloadsState,
  }),
);

const without = <T,>(record: Record<string, T>, key: string) => Object.fromEntries(Object.entries(record).filter(([k]) => k !== key));
const running = new Map<string, AbortController>();

/** Downloads or updates a translation. Resolves to whether it is now on the phone. */
export async function downloadTranslation(entry: CatalogueEntry): Promise<boolean> {
  const { key } = entry;
  if (running.has(key)) return false;
  const controller = new AbortController();
  running.set(key, controller);
  const setProgress = (value: number) => useDownloads.setState((s) => ({ progress: { ...s.progress, [key]: value } }));
  useDownloads.setState((s) => ({ failed: without(s.failed, key) }));
  setProgress(0);
  let shown = 0;
  try {
    const missing = await fetchTranslation(
      key,
      entry.url,
      (bytes) => {
        const part = Math.min(0.99, bytes / entry.size);
        if (part - shown < 0.03) return;
        shown = part;
        setProgress(part);
      },
      controller.signal,
    );
    const { language, translator, version, rtl } = entry;
    useDownloads.setState((s) => ({ downloaded: { ...s.downloaded, [key]: { key, language, translator, version, rtl, missing } } }));
    return true;
  } catch (e) {
    if (!controller.signal.aborted) {
      console.warn('[quran] translation download failed', key, e);
      useDownloads.setState((s) => ({ failed: { ...s.failed, [key]: true } }));
    }
    return false;
  } finally {
    running.delete(key);
    useDownloads.setState((s) => ({ progress: without(s.progress, key) }));
  }
}

export const cancelDownload = (key: string) => running.get(key)?.abort();

export function removeTranslation(key: string) {
  useDownloads.setState((s) => ({ downloaded: without(s.downloaded, key) }));
  deleteDownloaded(key);
}
