import { Canvas, Fill, ImageShader, makeImageFromView, Shader, type SkImage } from '@shopify/react-native-skia';
import { createRef, useEffect, useState, type ComponentRef, type ReactNode, type RefObject } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, GestureHandlerRootView, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { useTheme } from '@/theme';

import { PAGE_CURL, toRgb } from './pageCurl';

type ViewRef = ComponentRef<typeof View>;

/** A full swipe across the screen turns this much of a page; the release finishes it. */
const SWIPE_SPAN = 1.6;
const TURN_AT = 0.22;
const FLICK_VELOCITY = 500;
const EASE = Easing.bezier(0.77, 0, 0.175, 1);
/** Fallback when a page's picture is not ready yet: a plain turn about the binding. */
const TURNED_DEG = 95;
/** Pictures are taken once a page has settled and its text has been fitted. */
const CAPTURE_DELAY = 400;

export interface PageSize {
  width: number;
  height: number;
}

interface Pages {
  count: number;
  /** Page being shown or turned to. */
  page: number;
  setPage: (page: number) => void;
  /** Fractional page number shared by all leaves; 2.5 is halfway through turning page 2. */
  position: SharedValue<number>;
  goal: SharedValue<number>;
  /** Lean of the fold, from where the page was taken hold of. */
  tilt: SharedValue<number>;
  /** Turns to a page without a swipe. */
  turnTo: (page: number) => void;
}

export function usePages(count: number, initial: number): Pages {
  const reduced = useReducedMotion();
  const [page, setPage] = useState(initial);
  const position = useSharedValue(initial);
  const goal = useSharedValue(initial);
  const tilt = useSharedValue(0.1);

  const turnTo = (target: number) => {
    if (target < 0 || target >= count) return;
    // Only neighbouring pages are rendered, so longer jumps do not animate.
    const jump = reduced || Math.abs(position.get() - target) > 1.5;
    goal.set(target);
    tilt.set(0.1);
    position.set(jump ? target : withTiming(target, { duration: 750, easing: EASE }));
    setPage(target);
  };

  return { count, page, setPage, position, goal, tilt, turnTo };
}

interface Props {
  pages: Pages;
  renderPage: (page: number, size: PageSize) => ReactNode;
  /** Changes whenever the look of the pages changes, so that their pictures are taken again. */
  snapshotKey?: string;
}

/**
 * Pages bound on the right, like a printed Quran: dragging to the right lifts
 * the page by its left edge and rolls it over towards the binding, showing the
 * next page beneath; dragging to the left lays the previous page back down.
 * The page follows the finger and can be caught again before it settles.
 *
 * The bending page is a picture of it drawn with a curl shader; the pages
 * themselves stay ordinary views, so text and long presses work as usual.
 */
export function PageFlipper({ pages, renderPage, snapshotKey = '' }: Props) {
  const { count, page, setPage, position, goal, tilt } = pages;
  const reduced = useReducedMotion();
  const { colors } = useTheme();
  const [size, setSize] = useState<PageSize | null>(null);
  const start = useSharedValue(0);
  const width = size?.width ?? 1;
  const height = size?.height ?? 1;

  // One view ref per page, kept for the life of the flipper.
  const [views] = useState(() => new Map<number, RefObject<ViewRef | null>>());
  const refFor = (index: number) => {
    let ref = views.get(index);
    if (!ref) {
      ref = createRef<ViewRef>();
      views.set(index, ref);
    }
    return ref;
  };

  // Pictures of the page on show and the one before it: the two that can curl.
  const [images, setImages] = useState<Record<number, SkImage>>({});
  const cacheKey = `${snapshotKey}|${size?.width}x${size?.height}`;
  const [imagesKey, setImagesKey] = useState(cacheKey);
  if (imagesKey !== cacheKey) {
    setImagesKey(cacheKey);
    setImages({});
  }

  useEffect(() => {
    if (!size || reduced) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      // Let go of pictures of pages that can no longer curl.
      if (Object.keys(images).some((index) => Number(index) !== page && Number(index) !== page - 1)) {
        setImages((all) => Object.fromEntries(Object.entries(all).filter(([index]) => Number(index) === page || Number(index) === page - 1)));
      }
      for (const index of [page, page - 1]) {
        if (index < 0 || index >= count || images[index]) continue;
        const ref = refFor(index);
        if (!ref.current) continue;
        makeImageFromView(ref as unknown as Parameters<typeof makeImageFromView>[0])
          .then((image) => {
            if (!cancelled && image) setImages((all) => ({ ...all, [index]: image }));
          })
          .catch(() => {});
      }
    }, CAPTURE_DELAY);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  });

  const pan = usePanGesture({
    // Sideways drags turn the page; vertical ones are left to a page that scrolls.
    activeOffsetX: [-14, 14],
    failOffsetY: [-14, 14],
    maxPointers: 1,
    onActivate: (e) => {
      'worklet';
      start.set(position.get());
      // Taking hold near a corner leans the fold, as with real paper.
      tilt.set(((e.y / height) - 0.5) * 0.35);
    },
    onUpdate: (e) => {
      'worklet';
      if (reduced) return;
      const last = count - 1;
      const raw = start.get() + e.translationX / (width * SWIPE_SPAN);
      // A slight lift shows that nothing follows the last page.
      const eased = raw > last ? last + (raw - last) * 0.12 : Math.max(0, raw);
      position.set(Math.min(goal.get() + 1, Math.max(goal.get() - 1, eased)));
    },
    onDeactivate: (e) => {
      'worklet';
      const moved = e.translationX / (width * SWIPE_SPAN);
      let step = 0;
      if (!e.canceled) {
        if (moved > TURN_AT || (moved > 0 && e.velocityX > FLICK_VELOCITY)) step = 1;
        else if (moved < -TURN_AT || (moved < 0 && e.velocityX < -FLICK_VELOCITY)) step = -1;
      }
      const from = goal.get();
      const target = Math.min(count - 1, Math.max(0, from + step));
      goal.set(target);
      position.set(reduced ? target : withSpring(target, { duration: 600, dampingRatio: 1, velocity: e.velocityX / (width * SWIPE_SPAN) }));
      if (target !== from) scheduleOnRN(setPage, target);
    },
  });

  const paper = toRgb(colors.surface);

  return (
    <GestureHandlerRootView style={styles.fill}>
      <GestureDetector gesture={pan}>
        <View
          collapsable={false}
          style={[styles.fill, styles.clip, { backgroundColor: colors.background }]}
          onLayout={({ nativeEvent: { layout } }) => setSize({ width: layout.width, height: layout.height })}>
          {size
            ? [page + 1, page, page - 1]
                .filter((p) => p >= 0 && p < count)
                .map((p) => (
                  <Leaf key={p} index={p} position={position} width={size.width} current={p === page} curled={!!images[p]} viewRef={refFor(p)}>
                    {renderPage(p, size)}
                  </Leaf>
                ))
            : null}
          {size && !reduced ? (
            <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
              {[page, page - 1].map((p) =>
                images[p] ? <Curl key={p} index={p} image={images[p]} position={position} tilt={tilt} size={size} paper={paper} /> : null,
              )}
            </Canvas>
          ) : null}
        </View>
      </GestureDetector>
    </GestureHandlerRootView>
  );
}

interface CurlProps {
  index: number;
  image: SkImage;
  position: SharedValue<number>;
  tilt: SharedValue<number>;
  size: PageSize;
  paper: [number, number, number];
}

/** The picture of one page, bent by how far it has been turned. */
function Curl({ index, image, position, tilt, size, paper }: CurlProps) {
  const uniforms = useDerivedValue(() => ({
    size: [size.width, size.height],
    progress: position.get() - index,
    tilt: tilt.get(),
    paper,
  }));
  if (!PAGE_CURL) return null;
  return (
    <Fill>
      <Shader source={PAGE_CURL} uniforms={uniforms}>
        <ImageShader image={image} fit="fill" rect={{ x: 0, y: 0, width: size.width, height: size.height }} />
      </Shader>
    </Fill>
  );
}

interface LeafProps {
  index: number;
  position: SharedValue<number>;
  width: number;
  current: boolean;
  /** Whether a picture of this page is ready to be curled in its place. */
  curled: boolean;
  viewRef: RefObject<ViewRef | null>;
  children: ReactNode;
}

function Leaf({ index, position, width, current, curled, viewRef, children }: LeafProps) {
  const turn = useAnimatedStyle(() => {
    const turned = Math.min(1, Math.max(0, position.get() - index));
    // A turned page moves out of view but stays drawn, so that its picture can be taken.
    const away = turned >= 1;
    const bending = turned > 0 && !away && curled;
    return {
      opacity: bending ? 0 : 1,
      transform: [
        { translateX: away ? -3 * width : 0 },
        { perspective: 1600 },
        { rotateY: `${away || bending ? 0 : turned * TURNED_DEG}deg` },
      ],
    };
  });

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, styles.leaf, turn]}
      pointerEvents={current ? 'auto' : 'none'}
      accessibilityElementsHidden={!current}
      importantForAccessibility={current ? 'auto' : 'no-hide-descendants'}>
      <View ref={viewRef} collapsable={false} style={styles.fill}>
        {children}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  clip: { overflow: 'hidden' },
  // The binding: without a picture, a page turns about its right edge.
  leaf: { transformOrigin: 'right' },
});
