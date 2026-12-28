import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { MUEZZINS } from '../sounds';

const root = join(__dirname, '../../../..');

describe('adhan recordings', () => {
  it('have unique ids usable as Android resource and channel names', () => {
    expect(new Set(MUEZZINS.map((m) => m.id)).size).toBe(MUEZZINS.length);
    for (const m of MUEZZINS) {
      expect(m.id).toMatch(/^[a-z0-9_]+$/);
      expect(m.file).toBe(`adhan_${m.id}.wav`);
    }
  });

  it('ship both files, and the notification sound is registered in the app config', () => {
    const config = readFileSync(join(root, 'app.config.ts'), 'utf8');
    for (const m of MUEZZINS) {
      expect(existsSync(join(root, 'assets/sounds', m.file))).toBe(true);
      expect(existsSync(join(root, 'assets/adhan', `${m.id}.mp3`))).toBe(true);
      expect(config).toContain(`'${m.id}'`);
    }
  });

  it('keep notification sounds within the 30 seconds iOS plays', () => {
    for (const m of MUEZZINS) {
      const wav = readFileSync(join(root, 'assets/sounds', m.file));
      const byteRate = wav.readUInt32LE(28);
      const dataBytes = wav.length - 44;
      expect(dataBytes / byteRate).toBeLessThanOrEqual(30);
    }
  });

  it('credit every recording with its licence and source', () => {
    for (const m of MUEZZINS) {
      expect(m.credit).toBeTruthy();
      expect(m.licence).toMatch(/CC|Public domain/);
      expect(m.source).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
    }
  });
});
