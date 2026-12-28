/**
 * Tells whether QuranEnc has published newer versions of the bundled translations.
 * Its terms ask apps to keep to the latest version. Run: node scripts/check-translations.mjs
 *
 * To update one: download its CSV, replace the file in data/quran, update the version and
 * checksum in scripts/build-quran.mjs, then run that script and build-quran-search.mjs.
 */
import { ENC } from './quranenc.mjs';

let outdated = 0;
for (const { id, language, version } of ENC) {
  const response = await fetch(`https://quranenc.com/api/v1/translations/list/${language}`);
  if (!response.ok) throw new Error(`QuranEnc answered ${response.status}`);
  const latest = (await response.json()).translations.find((t) => t.key === id);
  if (!latest) throw new Error(`${id} is no longer listed`);
  const current = latest.version === version;
  if (!current) outdated++;
  console.log(`${id}: bundled ${version}, latest ${latest.version}${current ? '' : `  UPDATE: ${latest.csv_url}`}`);
}
process.exitCode = outdated ? 1 : 0;
