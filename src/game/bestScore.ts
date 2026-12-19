import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'beach-ball/best';

// A storage problem should never stop the game, so both functions recover.

export async function loadBest(): Promise<number> {
  try {
    const best = Number(await AsyncStorage.getItem(KEY));
    return Number.isSafeInteger(best) && best > 0 ? best : 0;
  } catch {
    return 0;
  }
}

export async function saveBest(score: number): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, String(score));
  } catch (error) {
    console.warn('Could not save the best score', error);
  }
}
