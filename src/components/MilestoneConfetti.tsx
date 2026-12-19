import { StyleSheet, View } from 'react-native';
import { Confetti } from 'react-native-fast-confetti';

import type { Milestone } from '@/game/useScore';

const COLORS = ['#F25F4C', '#FFC93C', '#2A9D8F', '#FFFFFF'];

export function MilestoneConfetti({ milestone }: { milestone: Milestone | null }) {
  if (!milestone) {
    return null;
  }

  // A new key replays the animation at the next milestone.
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Confetti key={milestone} autoplay fadeOutOnEnd count={120} colors={COLORS}>
        <Confetti.Flake width={8} height={14} />
        <Confetti.Flake size={10} radius={5} />
      </Confetti>
    </View>
  );
}
