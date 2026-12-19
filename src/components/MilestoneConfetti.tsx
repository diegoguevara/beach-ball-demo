import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { Confetti, type ConfettiMethods } from 'react-native-fast-confetti';

import type { Milestone } from '@/game/useScore';

const COLORS = ['#F25F4C', '#FFC93C', '#2A9D8F', '#FFFFFF'];

export function MilestoneConfetti({ milestone }: { milestone: Milestone | null }) {
  const confetti = useRef<ConfettiMethods>(null);

  // The flake paths are computed on the UI thread when this mounts, before the run starts.
  // reset and resume replay them; restart would compute them again and freeze the ball.
  useEffect(() => {
    confetti.current?.reset();
    if (milestone) {
      confetti.current?.resume();
    }
  }, [milestone]);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Confetti ref={confetti} autoplay={false} fadeOutOnEnd count={120} colors={COLORS}>
        <Confetti.Flake width={8} height={14} />
        <Confetti.Flake size={10} radius={5} />
      </Confetti>
    </View>
  );
}
