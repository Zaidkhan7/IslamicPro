import { Skia } from '@shopify/react-native-skia';

/**
 * A page bound on its right edge, lifted by its left edge and rolled over a
 * cylinder towards the binding, as a printed page bends when it is turned.
 *
 * Uniforms:
 *  - size: the page in points
 *  - progress: 0 lying flat, 1 turned out of view
 *  - tilt: lean of the fold, in radians, from where the page was taken hold of
 *  - paper: colour of the paper, seen on the back of the page
 *
 * The child shader `page` is a picture of the page. Outside the page the
 * result is transparent, so the next page shows through, darkened by the
 * curl's shadow.
 */
const SOURCE = `
uniform shader page;
uniform float2 size;
uniform float progress;
uniform float tilt;
uniform float3 paper;

const float PI = 3.14159265;

bool inside(float2 p) {
  return p.x >= 0.0 && p.y >= 0.0 && p.x <= size.x && p.y <= size.y;
}

half4 front(float2 p, float light) {
  half4 c = page.eval(p);
  return half4(c.rgb * light, 1.0);
}

half4 back(float2 p, float light) {
  // Paper seen from behind, with the print faintly showing through.
  half3 c = mix(half3(paper), page.eval(p).rgb, 0.1);
  return half4(c * light, 1.0);
}

half4 main(float2 p) {
  if (progress <= 0.0 || progress >= 1.0) return half4(0.0);
  float w = size.x;
  float h = size.y;
  float r = w * 0.15;
  // Unit vector from the fold towards the free edge (left), leaning with the tilt.
  float2 n = float2(-cos(tilt), sin(tilt));
  float lean = abs(tan(tilt)) * h * 0.5;
  // The fold sweeps from beyond the free edge to beyond the binding.
  float2 axis = float2(mix(-lean, w + r * 1.2 + lean, progress), h * 0.5);
  float d = dot(p - axis, n);

  if (d > r) {
    // The uncovered page, in the shadow of the curl.
    float shadow = 0.32 * (1.0 - smoothstep(r, r * 2.6, d));
    return half4(0.0, 0.0, 0.0, shadow);
  }
  if (d >= 0.0) {
    // On the cylinder: the top of it shows the back of the page.
    float a = asin(d / r);
    float2 top = p + n * (r * (PI - a) - d);
    if (inside(top)) return back(top, 0.8 + 0.2 * sin(a));
    float2 under = p + n * (r * a - d);
    if (inside(under)) return front(under, 0.62 + 0.38 * cos(a));
    return half4(0.0, 0.0, 0.0, 0.32 * (1.0 - smoothstep(0.0, r * 2.6, d)));
  }
  // Behind the fold: the turned-over part lies on top of the flat part.
  float2 over = p + n * (PI * r - 2.0 * d);
  if (inside(over)) {
    // Brighter towards the fold, as paper catches the light where it bends.
    return back(over, 0.9 + 0.1 * smoothstep(-r * 4.0, 0.0, d));
  }
  // The part still lying flat, darkened close to the fold.
  return front(p, 1.0 - 0.2 * smoothstep(-r * 1.5, 0.0, d));
}
`;

export const PAGE_CURL = Skia.RuntimeEffect.Make(SOURCE);

/** #RRGGBB to 0–1 channels; anything else reads as warm paper. */
export function toRgb(hex: string): [number, number, number] {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(hex);
  if (!m) return [0.99, 0.97, 0.93];
  return [parseInt(m[1], 16) / 255, parseInt(m[2], 16) / 255, parseInt(m[3], 16) / 255];
}
