import type { GameConfig } from '../types/game';

export interface ComboUpdateResult {
  nextMultiplier: number;
  pointsAwarded: number;
  isComboActive: boolean;
}

export function calculateFindPoints(
  currentMultiplier: number,
  lastFindAt: number | null,
  now: number,
  config: GameConfig
): ComboUpdateResult {
  const { min, max, comboWindowMs, stepPerFind } = config.economy.multiplier;
  const isComboActive = lastFindAt !== null && now - lastFindAt <= comboWindowMs;

  const activeMultiplier = isComboActive
    ? Math.min(max, currentMultiplier + stepPerFind)
    : min;

  const pointsAwarded = config.economy.baseItemPoints * activeMultiplier;

  return {
    nextMultiplier: activeMultiplier,
    pointsAwarded,
    isComboActive,
  };
}

export function resetMultiplierOnPenalty(config: GameConfig): number {
  return config.economy.multiplier.min;
}

/**
 * Forward-timer scoring: the higher the elapsed time, the smaller the speed bonus.
 */
export function calculateForwardSpeedBonus(
  elapsedSeconds: number,
  config: GameConfig
): number {
  const { speedBonusMax, speedBonusTargetSeconds } = config.economy;
  const ratio = Math.max(0, 1 - elapsedSeconds / speedBonusTargetSeconds);
  return Math.round(speedBonusMax * ratio);
}
