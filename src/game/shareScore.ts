import { Share } from 'react-native';

export function shareMessage(taps: number): string {
  return `I kept the beach ball up for ${taps} ${taps === 1 ? 'tap' : 'taps'}`;
}

export async function shareScore(taps: number): Promise<void> {
  try {
    await Share.share({ message: shareMessage(taps) });
  } catch (error) {
    console.warn('Could not open the share sheet', error);
  }
}
