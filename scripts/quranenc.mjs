/**
 * Translations from QuranEnc.com, whose terms allow republishing if the text (with
 * its footnotes) is unchanged, the publisher, source and version are shown, and the
 * latest version is used (https://quranenc.com/en/home, "Terms and Policies").
 */
export const ENC = [
  { id: 'english_hilali_khan', language: 'en', out: 'en.hilali', version: '1.1.3', sha256: '819ba5c14495ebd37c0b12005ed5d145bf9bdbfa0943e9224ac26cf077e3c9f8' },
  { id: 'urdu_junagarhi', language: 'ur', out: 'ur.junagarhi', version: '1.1.3', sha256: '027cd258d87285bdb8afbffa60fd141c450a1d029b14c16501355ab24481fec4' },
  { id: 'hindi_omari', language: 'hi', out: 'hi.umari', version: '1.1.5', sha256: '937dcb141be5df1003ea471ef65c17f1f8f2ff3e708402b444637511efc3814e' },
];

/** Rows of a CSV file, keeping every character inside the fields. */
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') field += c;
      else if (text[i + 1] === '"') {
        field += '"';
        i++;
      } else quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === ',' || c === '\n') {
      row.push(field);
      field = '';
      if (c === '\n') {
        rows.push(row);
        row = [];
      }
    } else if (c !== '\r') field += c;
  }
  if (quoted) throw new Error('CSV ends inside a quoted field');
  if (field || row.length) rows.push([...row, field]);
  return rows;
}
