import { Directory, File, Paths } from 'expo-file-system';

import { parseTranslation } from './csv';

type Part = 'ayahs' | 'notes';

/** Looked up each time, as iOS moves the app's folder when it updates. */
const folder = () => new Directory(Paths.document, 'translations');
const partFile = (key: string, part: Part) => new File(folder(), `${key}.${part}.json`);

/** Downloads a translation, checks that it is whole, and keeps it on the phone. Returns how many ayat it lacks. */
export async function fetchTranslation(key: string, url: string, onBytes: (bytes: number) => void, signal: AbortSignal): Promise<number> {
  if (!/^[a-z0-9_]+$/.test(key) || !url.startsWith('https://quranenc.com/')) throw new Error('Unexpected download address');
  const csv = await File.downloadFileAsync(url, new File(Paths.cache, `${key}.csv`), {
    idempotent: true,
    signal,
    onProgress: ({ bytesWritten }) => onBytes(bytesWritten),
  });
  try {
    const { ayahs, notes, missing } = parseTranslation(await csv.text());
    folder().create({ intermediates: true, idempotent: true });
    partFile(key, 'ayahs').write(JSON.stringify(ayahs));
    partFile(key, 'notes').write(JSON.stringify(notes));
    return missing;
  } finally {
    if (csv.exists) csv.delete();
  }
}

export async function readDownloaded<T>(key: string, part: Part): Promise<T> {
  return JSON.parse(await partFile(key, part).text()) as T;
}

export function deleteDownloaded(key: string) {
  for (const part of ['ayahs', 'notes'] as const) {
    const file = partFile(key, part);
    if (file.exists) file.delete();
  }
}
