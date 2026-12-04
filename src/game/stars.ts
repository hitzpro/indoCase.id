import type { GameConfig } from '../types/game';

export function calculateStarsFromScore(
  cumulativeScore: number,
  config: GameConfig
): number {
  const thresholds = config.economy.starThresholds;
  let earned = 0;
  for (let i = 0; i < thresholds.length; i += 1) {
    if (cumulativeScore >= thresholds[i]) {
      earned = i + 1;
    }
  }
  return Math.min(5, earned);
}

/**
 * Returns an array of 5 fill percentages (0..100) for each of the 5 scene stars
 * based on cumulative TKP score across attempts.
 */
export function calculateStarFillPercentages(
  cumulativeScore: number,
  config: GameConfig
): number[] {
  const thresholds = config.economy.starThresholds;
  return thresholds.slice(0, 5).map((targetThreshold, index) => {
    const prevThreshold = index === 0 ? 0 : thresholds[index - 1];
    if (cumulativeScore >= targetThreshold) return 100;
    if (cumulativeScore <= prevThreshold) return 0;
    const span = Math.max(1, targetThreshold - prevThreshold);
    const pct = ((cumulativeScore - prevThreshold) / span) * 100;
    return Math.max(0, Math.min(100, pct));
  });
}

export function getNextStarThreshold(
  cumulativeScore: number,
  config: GameConfig
): { nextStar: number; targetScore: number } | null {
  const thresholds = config.economy.starThresholds;
  for (let i = 0; i < thresholds.length; i += 1) {
    if (cumulativeScore < thresholds[i]) {
      return {
        nextStar: i + 1,
        targetScore: thresholds[i],
      };
    }
  }
  return null;
}

export function spendStars(
  currentStars: number,
  cost: number
): { ok: boolean; remainingStars: number } {
  if (cost < 0 || !Number.isFinite(cost)) {
    return { ok: false, remainingStars: currentStars };
  }
  if (currentStars < cost) {
    return { ok: false, remainingStars: currentStars };
  }
  return {
    ok: true,
    remainingStars: currentStars - cost,
  };
}
