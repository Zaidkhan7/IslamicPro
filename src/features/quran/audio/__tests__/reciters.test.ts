import { ayahAudioUrl, DEFAULT_RECITER, getReciter, RECITERS } from '../reciters';

describe('reciters', () => {
  it('have unique ids and secure addresses', () => {
    expect(new Set(RECITERS.map((r) => r.id)).size).toBe(RECITERS.length);
    for (const r of RECITERS) expect(r.base).toMatch(/^https:\/\/.+\/$/);
  });

  it('address an ayah as SSSAAA.mp3', () => {
    expect(ayahAudioUrl(getReciter(7), 2, 255)).toBe('https://verses.quran.com/Alafasy/mp3/002255.mp3');
    expect(ayahAudioUrl(getReciter(6), 114, 6)).toBe('https://mirrors.quranicaudio.com/everyayah/Husary_64kbps/114006.mp3');
  });

  it('falls back to the default reciter for an unknown id', () => {
    expect(getReciter(9999).id).toBe(RECITERS[0].id);
    expect(getReciter(DEFAULT_RECITER).id).toBe(DEFAULT_RECITER);
  });
});
