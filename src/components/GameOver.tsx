import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/constants/colors';

type Props = { score: number; best: number; onRestart: () => void; onShare: () => void };

export function GameOver({ score, best, onRestart, onShare }: Props) {
  return (
    <View style={styles.panel}>
      <Text style={styles.score}>{score}</Text>
      <Text style={styles.best}>Best: {best}</Text>
      <Pressable
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        onPress={onRestart}
        accessibilityRole="button"
        accessibilityLabel="Play again">
        <Text style={styles.buttonText}>Play again</Text>
      </Pressable>
      <Pressable
        style={({ pressed }) => [styles.link, pressed && styles.pressed]}
        onPress={onShare}
        accessibilityRole="button"
        accessibilityLabel="Share score">
        <Text style={styles.linkText}>Share score</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    width: 280,
    padding: 24,
    gap: 12,
    borderRadius: 24,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  score: { color: colors.ink, fontSize: 64, fontWeight: '800', fontVariant: ['tabular-nums'] },
  best: { color: colors.ink, fontSize: 18, marginBottom: 8 },
  button: {
    alignSelf: 'stretch',
    minHeight: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.ink,
  },
  link: { alignSelf: 'stretch', minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  linkText: { color: colors.ink, fontSize: 17, fontWeight: '600' },
  pressed: { opacity: 0.8 },
  buttonText: { color: '#FFFFFF', fontSize: 17, fontWeight: '600' },
});
