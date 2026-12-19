import { StyleSheet, Text, View } from 'react-native';

import { Game } from '@/components/Game';
import { MaintenanceScreen } from '@/components/MaintenanceScreen';
import flags from '@/config/flags.json';
import { colors } from '@/constants/colors';

export default function Index() {
  if (flags.maintenance) {
    return (
      <MaintenanceScreen>
        <Game />
      </MaintenanceScreen>
    );
  }

  return (
    <View style={styles.home}>
      <Text style={styles.text}>Everything is up and running.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  home: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.sky },
  text: { color: colors.ink, fontSize: 18 },
});
