import { useCallback, useEffect, useRef, useState } from 'react';

import { loadBest, saveBest } from './bestScore';

export type Milestone = 10 | 25 | 50;

const MILESTONES: readonly number[] = [10, 25, 50] satisfies Milestone[];

export function useScore() {
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [over, setOver] = useState(false);
  const [roundKey, setRoundKey] = useState(0);
  const [milestone, setMilestone] = useState<Milestone | null>(null);

  const bestSoFar = useRef(0);

  useEffect(() => {
    loadBest().then((stored) => {
      if (stored >= bestSoFar.current) {
        bestSoFar.current = stored;
        setBest(stored);
      }
    });
  }, []);

  const onTaps = useCallback((taps: number) => {
    setScore(taps);
    if (MILESTONES.includes(taps)) {
      setMilestone(taps as Milestone);
    }
  }, []);

  const onOver = useCallback((taps: number) => {
    setScore(taps);
    setOver(true);
    if (taps > bestSoFar.current) {
      bestSoFar.current = taps;
      setBest(taps);
      saveBest(taps);
    }
  }, []);

  const restart = useCallback(() => {
    setScore(0);
    setOver(false);
    setMilestone(null);
    setRoundKey((key) => key + 1);
  }, []);

  return { score, best, over, roundKey, milestone, onTaps, onOver, restart };
}
