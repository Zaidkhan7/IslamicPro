/** SVG path builders shared by the illustrations. */

/** Onion dome sitting on `baseY`, centred at `cx`, half-width `r`, height `h`. */
function dome(cx: number, baseY: number, r: number, h: number): string {
  return [
    `M${cx - r},${baseY}`,
    `C${cx - r},${baseY - h * 0.7} ${cx - r * 0.25},${baseY - h * 0.85} ${cx},${baseY - h}`,
    `C${cx + r * 0.25},${baseY - h * 0.85} ${cx + r},${baseY - h * 0.7} ${cx + r},${baseY}`,
    'Z',
    // finial
    `M${cx - 0.8},${baseY - h} h1.6 v${-h * 0.18} h-1.6 Z`,
  ].join(' ');
}

export function minaret(x: number, baseY: number, w: number, h: number): string {
  const top = baseY - h;
  const cap = w * 1.1;
  return [
    `M${x},${baseY} h${w} v${-h} h${-w} Z`, // shaft
    `M${x - w * 0.25},${top + h * 0.28} h${w * 1.5} v${-2.5} h${-w * 1.5} Z`, // balcony
    dome(x + w / 2, top, cap / 2, cap * 1.1),
  ].join(' ');
}

export function mosque(cx: number, baseY: number, scale: number): string {
  const s = scale;
  return [
    `M${cx - 34 * s},${baseY} h${68 * s} v${-22 * s} h${-68 * s} Z`, // hall
    dome(cx, baseY - 22 * s, 22 * s, 30 * s), // main dome
    dome(cx - 24 * s, baseY - 22 * s, 8 * s, 12 * s),
    dome(cx + 24 * s, baseY - 22 * s, 8 * s, 12 * s),
    minaret(cx - 46 * s, baseY, 5 * s, 62 * s),
    minaret(cx + 41 * s, baseY, 5 * s, 62 * s),
  ].join(' ');
}

/** Pointed-arch opening standing on `baseY`. */
export function arch(cx: number, baseY: number, w: number, h: number): string {
  const r = w / 2;
  const shoulder = baseY - h * 0.55;
  return `M${cx - r},${baseY} V${shoulder} Q${cx - r},${baseY - h * 0.85} ${cx},${baseY - h} Q${cx + r},${baseY - h * 0.85} ${cx + r},${shoulder} V${baseY} Z`;
}
