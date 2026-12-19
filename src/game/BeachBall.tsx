import {
  Canvas,
  Circle,
  Group,
  Oval,
  Path,
  RadialGradient,
  Rect,
  Skia,
  vec,
} from '@shopify/react-native-skia';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import { GestureDetector, useManualGesture } from 'react-native-gesture-handler';
import { useDerivedValue, useFrameCallback, useSharedValue } from 'react-native-reanimated';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';

import { colors } from '@/constants/colors';

import { makeWorld, type World } from './physics';
import { newRound, pauseRound, resizeRound, tapRound, tickRound } from './round';

type Props = {
  onTaps: (taps: number) => void;
  onOver: (taps: number) => void;
  /** Change it to start a new round. */
  roundKey: number;
};

export function BeachBall(props: Props) {
  const [world, setWorld] = useState<World | null>(null);

  return (
    <View
      style={styles.fill}
      onLayout={({ nativeEvent: { layout } }) => setWorld(makeWorld(layout.width, layout.height))}>
      {world && <Scene {...props} world={world} />}
    </View>
  );
}

function Scene({ onTaps, onOver, roundKey, world }: Props & { world: World }) {
  const round = useSharedValue(newRound(world));
  const spin = useSharedValue(0);
  const panels = useMemo(() => makePanels(world.radius), [world.radius]);

  const shown = useRef({ roundKey, world });
  useEffect(() => {
    const last = shown.current;
    shown.current = { roundKey, world };
    if (last.roundKey !== roundKey) {
      round.set(newRound(world));
      spin.set(0);
    } else if (last.world !== world) {
      scheduleOnUI(() => {
        'worklet';
        round.set(resizeRound(round.get(), last.world, world));
      });
    }
  }, [round, spin, roundKey, world]);

  // Leaving the app must not cost the player the run.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') {
        scheduleOnUI(() => {
          'worklet';
          round.set(pauseRound(round.get()));
        });
      }
    });
    return () => subscription.remove();
  }, [round]);

  // Runs on the UI thread. React only hears about the end of the run.
  useFrameCallback(({ timeSincePreviousFrame }) => {
    const before = round.get();
    const after = tickRound(before, timeSincePreviousFrame ?? 0, world);
    if (after === before) {
      return;
    }
    round.set(after);
    spin.set(spin.get() + (after.ball.x - before.ball.x) / world.radius);
    if (after.phase === 'over') {
      scheduleOnRN(onOver, after.taps);
    }
  });

  // Reacts to touch down, for every finger, so fast play with two thumbs works.
  const taps = useManualGesture({
    onTouchesDown: (event) => {
      'worklet';
      for (const touch of event.changedTouches) {
        const before = round.get();
        const after = tapRound(before, touch.x, touch.y, performance.now(), world);
        if (after !== before) {
          round.set(after);
          scheduleOnRN(onTaps, after.taps);
        }
      }
    },
  });

  const position = useDerivedValue(() => {
    const { x, y } = round.get().ball;
    return [{ translateX: x }, { translateY: y }];
  });
  const rotation = useDerivedValue(() => [{ rotate: spin.get() }]);

  // The shadow shrinks and fades as the ball rises.
  const closeness = useDerivedValue(() =>
    Math.max(0, Math.min(1, round.get().ball.y / (world.floorY - world.radius))),
  );
  const shadowRect = useDerivedValue(() => {
    const width = world.radius * (0.8 + 1.1 * closeness.get());
    const height = width * 0.18;
    return {
      x: round.get().ball.x - width / 2,
      y: world.floorY - height / 2,
      width,
      height,
    };
  });
  const shadowOpacity = useDerivedValue(() => 0.08 + 0.22 * closeness.get());

  return (
    <GestureDetector gesture={taps}>
      <View style={styles.fill} accessible accessibilityLabel="Beach ball game. Tap the ball.">
        <Canvas style={styles.fill} pointerEvents="none">
          <Rect x={0} y={0} width={world.width} height={world.height} color={colors.sky} />
          <Rect
            x={0}
            y={world.floorY}
            width={world.width}
            height={world.height - world.floorY}
            color={colors.sand}
          />
          <Oval rect={shadowRect} color={colors.ink} opacity={shadowOpacity} />
          <Group transform={position}>
            <Group transform={rotation}>
              {panels.map((path, index) => (
                <Path key={index} path={path} color={colors.panels[index]} />
              ))}
              <Circle cx={0} cy={-world.radius * 0.2} r={world.radius * 0.14} color="#FFFFFF" />
            </Group>
            <Circle cx={0} cy={0} r={world.radius}>
              <RadialGradient
                c={vec(-world.radius * 0.35, -world.radius * 0.45)}
                r={world.radius * 1.5}
                colors={['#FFFFFF66', '#FFFFFF00', '#17324D40']}
                positions={[0, 0.45, 1]}
              />
            </Circle>
          </Group>
        </Canvas>
      </View>
    </GestureDetector>
  );
}

/** Six curved panels that meet at a pole a little above the center. */
function makePanels(radius: number) {
  const pole = { x: 0, y: -radius * 0.2 };
  const count = colors.panels.length;
  const rim = (index: number) => {
    const angle = (index / count) * 2 * Math.PI;
    return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius };
  };
  const bend = (index: number) => {
    const angle = ((index + 0.35) / count) * 2 * Math.PI;
    return { x: Math.cos(angle) * radius * 0.6, y: Math.sin(angle) * radius * 0.6 };
  };

  return colors.panels.map((_, index) => {
    const [from, to, out, back] = [rim(index), rim(index + 1), bend(index), bend(index + 1)];
    const svg =
      `M ${pole.x} ${pole.y} Q ${out.x} ${out.y} ${from.x} ${from.y} ` +
      `A ${radius} ${radius} 0 0 1 ${to.x} ${to.y} Q ${back.x} ${back.y} ${pole.x} ${pole.y} Z`;
    return Skia.Path.MakeFromSVGString(svg)!;
  });
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});
