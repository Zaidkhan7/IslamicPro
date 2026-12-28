import { isValidElement, type ComponentType, type ReactNode } from 'react';
import type { CSSAnimationKeyframes } from 'react-native-reanimated';

import { countFrames, Layer, SCENES } from '../components/scenes';

// Only the keyframe data is under test; the native module is not available in Jest.
jest.mock('react-native-reanimated', () => ({ __esModule: true, default: { View: 'View' } }));

/** Keyframes of every animated layer, found by expanding a scene's own components. */
function framesIn(node: ReactNode): CSSAnimationKeyframes[] {
  if (Array.isArray(node)) return node.flatMap(framesIn);
  if (!isValidElement<{ children?: ReactNode; frames?: CSSAnimationKeyframes }>(node)) return [];
  if (node.type === Layer) return node.props.frames ? [node.props.frames] : [];
  if (typeof node.type === 'function') return framesIn((node.type as (p: object) => ReactNode)(node.props));
  return framesIn(node.props.children);
}

const shape = (style: object) =>
  Object.entries(style).map(([key, value]) => (key === 'transform' ? (value as object[]).map((t) => Object.keys(t)[0]).join() : key));

function check(frames: CSSAnimationKeyframes) {
  const entries = Object.entries(frames as Record<string, object>).map(([at, style]) => [parseFloat(at), style] as const);
  const offsets = entries.map(([at]) => at).sort((a, b) => a - b);
  expect(offsets[0]).toBe(0);
  expect(offsets[offsets.length - 1]).toBe(100);
  expect(offsets.every(Number.isFinite)).toBe(true);
  // Every keyframe sets the same properties, so nothing jumps between them.
  for (const [, style] of entries) expect(shape(style)).toEqual(shape(entries[0][1]));
}

describe('rite animations', () => {
  it.each(Object.entries(SCENES))('%s has valid keyframes', (_, { Art }) => {
    const frames = framesIn((Art as ComponentType<{ ar: boolean }> as (p: { ar: boolean }) => ReactNode)({ ar: false }));
    expect(frames.length).toBeGreaterThan(0);
    frames.forEach(check);
  });

  it('counts to seven', () => {
    for (let n = 1; n <= 7; n++) check(countFrames(n));
  });
});
