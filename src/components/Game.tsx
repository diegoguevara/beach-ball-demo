import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GameOver } from '@/components/GameOver';
import { MilestoneConfetti } from '@/components/MilestoneConfetti';
import { colors } from '@/constants/colors';
import { BeachBall } from '@/game/BeachBall';
import { shareScore } from '@/game/shareScore';
import { useScore } from '@/game/useScore';

export function Game() {
  const insets = useSafeAreaInsets();
  const { score, best, over, roundKey, milestone, onTaps, onOver, restart } = useScore();

  return (
    <View style={styles.fill}>
      <BeachBall onTaps={onTaps} onOver={onOver} roundKey={roundKey} />
      <MilestoneConfetti milestone={milestone} />

      {over ? (
        <View style={styles.overlay}>
          <GameOver score={score} best={best} onRestart={restart} onShare={() => shareScore(score)} />
        </View>
      ) : (
        <View style={[styles.hud, { top: insets.top + 110 }]} pointerEvents="none">
          {score > 0 ? (
            <Text style={styles.score}>{score}</Text>
          ) : (
            <Text style={styles.hint}>Tap the ball to start</Text>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  overlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#17324D59',
  },
  hud: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  score: { color: colors.ink, fontSize: 72, fontWeight: '800', fontVariant: ['tabular-nums'] },
  hint: { color: colors.ink, fontSize: 18, fontWeight: '600' },
});
