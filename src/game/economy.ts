import type { EnergyPackDef, GameplayItemDef, GameplayItemId } from '../types/game';

export const CASE_2_UNLOCK_STARS = 2;
export const PROMOTED_RANK_AFTER_CASE_1 = 'Inspektur Polisi';

export const GAMEPLAY_SHOP_ITEMS: GameplayItemDef[] = [
  {
    id: 'vision',
    name: 'Vision',
    price: 100,
    benefit: 'Preview bentuk benda 0 detik',
    shortDesc: 'Menampilkan preview bentuk target secara instan saat hover tanpa delay.',
  },
  {
    id: 'score_x6',
    name: 'Skor ×6',
    price: 150,
    benefit: 'Combo ×6 bertahan sampai salah klik',
    shortDesc: 'Memulai TKP dengan multiplier ×6 dan bertahan hingga salah klik.',
  },
  {
    id: 'double_coins',
    name: 'Koin ×2',
    price: 200,
    benefit: 'Total koin akhir TKP ×2',
    shortDesc: 'Menggandakan seluruh koin yang diperoleh di akhir olah TKP.',
  },
];

export const ENERGY_SHOP_PACKS: EnergyPackDef[] = [
  {
    id: 'air-kemasan',
    name: 'Air Kemasan',
    amount: 20,
    basePrice: 20,
  },
  {
    id: 'ayam-geprek',
    name: 'Ayam Geprek',
    amount: 50,
    basePrice: 45,
  },
  {
    id: 'nasi-padang',
    name: 'Nasi Padang',
    amount: 100,
    basePrice: 80,
  },
];

export function getGameplayItemDef(id: GameplayItemId): GameplayItemDef {
  return GAMEPLAY_SHOP_ITEMS.find((item) => item.id === id) ?? GAMEPLAY_SHOP_ITEMS[0];
}

export function requiredXpForNextLevel(level: number): number {
  const safeLevel = Math.max(1, Math.floor(level));
  return 1000 * Math.pow(2, safeLevel - 1);
}

export function calculateXpEarnedFromScore(score: number): number {
  return Math.max(0, Math.floor(score / 1000));
}

export function calculateCoinsEarnedFromScore(
  score: number,
  hasDoubleCoinsItem: boolean
): number {
  const baseCoins = Math.max(0, Math.floor(score / 1000 / 10));
  return hasDoubleCoinsItem ? baseCoins * 2 : baseCoins;
}

export function applyXpGain(
  currentLevel: number,
  currentXp: number,
  gainedXp: number
): { level: number; xp: number; leveledUp: boolean } {
  let level = Math.max(1, currentLevel);
  let xp = Math.max(0, currentXp) + Math.max(0, gainedXp);

  while (xp >= requiredXpForNextLevel(level)) {
    xp -= requiredXpForNextLevel(level);
    level += 1;
  }

  return {
    level,
    xp,
    leveledUp: level > currentLevel,
  };
}

/**
 * Energy prices scale per-case based on how many purchases occurred in that specific caseId.
 * Buying energy in Case 1 does not raise Case 2's prices, while returning to Case 1 keeps Case 1's escalated price.
 */
export function getEscalatedEnergyPackPrice(
  basePrice: number,
  purchaseCountInCase: number
): number {
  const safeCount = Math.max(0, Math.floor(purchaseCountInCase));
  return Math.round(basePrice * Math.pow(2, Math.min(6, safeCount)));
}
