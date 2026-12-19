import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '@/constants/colors';

export function MaintenanceScreen({ children }: { children?: ReactNode }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.screen}>
      <View style={StyleSheet.absoluteFill}>{children}</View>
      <View style={[styles.message, { paddingTop: insets.top + 24 }]} pointerEvents="none">
        <Text style={styles.title} accessibilityRole="header">
          {"We're moving to new servers"}
        </Text>
        <Text style={styles.body}>Keep the ball up while you wait.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.sky },
  message: { paddingHorizontal: 24, alignItems: 'center', gap: 6 },
  title: { color: colors.ink, fontSize: 24, fontWeight: '700', textAlign: 'center' },
  body: { color: colors.ink, fontSize: 16, textAlign: 'center' },
});
