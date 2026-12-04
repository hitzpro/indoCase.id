import type { GameConfig } from '../types/game';

export interface EnergyRegenResult {
  energy: number;
  lastRegenAt: number;
  gained: number;
}

export function calculateRegeneratedEnergy(
  currentEnergy: number,
  lastRegenAt: number,
  now: number,
  config: GameConfig
): EnergyRegenResult {
  const { maxEnergy, regenSeconds } = config.economy;
  if (currentEnergy >= maxEnergy) {
    return {
      energy: maxEnergy,
      lastRegenAt,
      gained: 0,
    };
  }

  const regenMs = regenSeconds * 1000;
  const elapsed = Math.max(0, now - lastRegenAt);
  const potentialGain = Math.floor(elapsed / regenMs);

  if (potentialGain <= 0) {
    return {
      energy: currentEnergy,
      lastRegenAt,
      gained: 0,
    };
  }

  const nextEnergy = Math.min(maxEnergy, currentEnergy + potentialGain);
  const actualGained = nextEnergy - currentEnergy;
  const nextLastRegenAt =
    nextEnergy >= maxEnergy ? now : lastRegenAt + actualGained * regenMs;

  return {
    energy: nextEnergy,
    lastRegenAt: nextLastRegenAt,
    gained: actualGained,
  };
}

export const MASTERED_TKP_ENERGY_COST = 10;

export function getTkpEnergyCost(sceneStars: number, config: GameConfig): number {
  return sceneStars >= 5
    ? Math.min(MASTERED_TKP_ENERGY_COST, config.economy.energyCost)
    : config.economy.energyCost;
}

export function canEnterTkp(
  energy: number,
  config: GameConfig,
  requiredCost = config.economy.energyCost
): boolean {
  return energy >= requiredCost;
}

export function consumeEnergyForTkp(
  currentEnergy: number,
  lastRegenAt: number,
  now: number,
  config: GameConfig,
  requiredCost = config.economy.energyCost
): { ok: boolean; energy: number; lastRegenAt: number } {
  const regen = calculateRegeneratedEnergy(currentEnergy, lastRegenAt, now, config);
  if (regen.energy < requiredCost) {
    return { ok: false, energy: regen.energy, lastRegenAt: regen.lastRegenAt };
  }

  const wasFull = regen.energy >= config.economy.maxEnergy;
  const nextEnergy = regen.energy - requiredCost;
  const nextLastRegenAt = wasFull ? now : regen.lastRegenAt;

  return {
    ok: true,
    energy: nextEnergy,
    lastRegenAt: nextLastRegenAt,
  };
}

export function secondsUntilNextEnergy(
  currentEnergy: number,
  lastRegenAt: number,
  now: number,
  config: GameConfig
): number {
  if (currentEnergy >= config.economy.maxEnergy) return 0;
  const regenMs = config.economy.regenSeconds * 1000;
  const elapsed = Math.max(0, now - lastRegenAt);
  const remainder = regenMs - (elapsed % regenMs);
  return Math.ceil(remainder / 1000);
}
