import { create } from 'zustand';
import configRaw from '../data/config.json';
import { CASE_001 } from '../data/cases/case-001';
import type {
  BoardTab,
  CaseData,
  CharacterId,
  DevCheckpoint,
  EnergyPackDef,
  EvidenceAnalysisState,
  GameConfig,
  GameStage,
  GameplayItemId,
  PersistedGameState,
  SuspectId,
  TkpSessionSummary,
} from '../types/game';
import {
  calculateRegeneratedEnergy,
  canEnterTkp,
  consumeEnergyForTkp,
  getTkpEnergyCost,
} from './energy';
import {
  CASE_2_UNLOCK_STARS,
  ENERGY_SHOP_PACKS,
  PROMOTED_RANK_AFTER_CASE_1,
  applyXpGain,
  calculateCoinsEarnedFromScore,
  calculateXpEarnedFromScore,
  getEscalatedEnergyPackPrice,
  getGameplayItemDef,
} from './economy';
import {
  collectEvidenceByStoryKeys,
  createInitialEvidenceStates,
  resolveCompletedAnalyses,
  startEvidenceAnalysis,
} from './evidence';
import {
  clearAutosave,
  createInitialGameState,
  deleteDevCheckpoint,
  listDevCheckpoints,
  loadAutosave,
  saveAutosave,
  saveDevCheckpoint,
} from './save';
import { calculateStarsFromScore } from './stars';
import { gameAudio } from './audio';
import {
  calculateCaseProgressPercent,
  CHAPTER_ONE_CHECKPOINTS,
} from './progress';

export const GAME_CONFIG = configRaw as GameConfig;
export const CASE_DATA: CaseData = CASE_001;
export const PARTNER_COOLDOWN_MS = 2 * 60 * 1000;

function mergeEvidenceStates(
  savedStates: Record<string, EvidenceAnalysisState> | undefined
): Record<string, EvidenceAnalysisState> {
  const base = createInitialEvidenceStates(CASE_DATA);
  if (!savedStates) return base;
  for (const key of Object.keys(base)) {
    if (savedStates[key]) {
      base[key] = savedStates[key];
    }
  }
  return base;
}

function prunePartnerCooldowns(
  cooldowns: Partial<Record<CharacterId, number>> | undefined,
  now: number
): Partial<Record<CharacterId, number>> {
  if (!cooldowns) return {};
  const next: Partial<Record<CharacterId, number>> = {};
  for (const [id, until] of Object.entries(cooldowns) as Array<[CharacterId, number | undefined]>) {
    if (id !== 'ferdy' && typeof until === 'number' && until > now) {
      next[id] = until;
    }
  }
  return next;
}

export interface ActiveCheckpointOverlay {
  id: string;
  chapterNumber: number;
  chapterTitle: string;
  milestoneLabel: string;
  milestoneDetail: string;
  prevPercent: number;
  nextPercent: number;
  deltaPercent: number;
}

interface GameStoreState extends PersistedGameState {
  hasSavedProgress: boolean;
  audioMuted: boolean;
  audioUnlocked: boolean;
  devCheckpoints: DevCheckpoint[];
  errorBanner: string | null;
  focusedLabEvidenceId: string | null;
  activeCheckpointOverlay: ActiveCheckpointOverlay | null;

  unlockAudio: () => void;
  toggleMute: () => void;
  startFromOpening: (resumeIfSaved?: boolean) => void;
  returnToOpeningMenu: () => void;
  advanceIntroDialog: () => void;
  submitPlayerProfile: (name: string) => void;
  setBoardTab: (tab: BoardTab) => void;
  openEvidenceInLab: (evidenceId: string) => void;
  setFocusedLabEvidenceId: (evidenceId: string | null) => void;
  setStage: (stage: GameStage) => void;
  setSelectedTier: (tierStar: number) => void;
  setSelectedPartner: (partnerId: CharacterId) => void;
  tickTimers: (now?: number) => void;

  launchTkpWithCountdown: (sceneId?: 'tkp-1' | 'tkp-2' | 'tkp-3') => boolean;
  beginTkpGameplayAfterCountdown: () => void;
  recordTkpCompletion: (
    params: {
      tierStar: number;
      itemScore: number;
      speedBonus: number;
      partnerAssistBonus: number;
      itemBonus: number;
      foundCount: number;
      totalCount: number;
      wrongClicks: number;
      maxMultiplier: number;
      elapsedSeconds: number;
    },
    collectedStoryKeys: string[]
  ) => TkpSessionSummary;
  returnToBoardFromTkp: () => void;
  dismissPostTkpDialog: () => void;
  dismissPostTkp2Dialog: () => void;
  dismissPostTkp3Dialog: () => void;
  triggerCheckpointOverlay: (checkpointId: string) => void;
  dismissCheckpointOverlay: () => void;
  addEnergyPack: (amount: number) => void;
  buyEnergyPackWithCoins: (
    caseId: string,
    packId: EnergyPackDef['id']
  ) => { ok: boolean; reason?: string };
  buyGameplayItem: (itemId: GameplayItemId) => { ok: boolean; reason?: string };
  setSelectedGameplayItem: (itemId: GameplayItemId | null) => void;

  beginEvidenceAnalysis: (evidenceId: string) => { ok: boolean; reason?: string };
  markEvidenceResultViewed: (evidenceId: string) => void;
  interrogateSuspect: (
    suspectId: SuspectId
  ) => { ok: boolean; isReplay?: boolean; reason?: 'insufficient_stars' };
  interrogateSuspectPhase2: (
    suspectId: SuspectId
  ) => { ok: boolean; isReplay?: boolean; reason?: 'insufficient_stars' };
  captureSuspect: (
    suspectId: SuspectId
  ) => { ok: boolean; isCorrect?: boolean; reason?: 'insufficient_stars' };
  unlockSuspectsAndView: () => void;
  unlockTkp2LahanSawit: () => void;
  completeBrandoFollowup: () => void;
  unlockSmokerClue: () => void;
  completeBrandoPhase2Followup: () => void;
  markArrestPromptShown: () => void;
  completeConfession: () => void;
  completePromotionIntro: () => void;
  markPartnerCooldown: (partnerId: CharacterId) => void;
  completeChapterOne: () => void;
  unlockCase2WithStars: () => { ok: boolean; reason?: 'insufficient_stars' };
  switchBoardCase: (caseNumber: 1 | 2) => void;
  clearError: () => void;

  // Dev Mode Actions (gated via import.meta.env.DEV)
  devFillEnergy: () => void;
  devAddStars: (amount: number) => void;
  devAddCoins: (amount: number) => void;
  devAddXp: (amount: number) => void;
  devSkipAnalysis: () => void;
  devUnlockTkp2: () => void;
  devUnlockTkp3: () => void;
  devUnlockEconomy: () => void;
  devRestartGame: () => void;
  devCreateCheckpoint: (label?: string) => void;
  devLoadCheckpoint: (checkpointId: string) => void;
  devRemoveCheckpoint: (checkpointId: string) => void;
}

function toPersistedSnapshot(state: GameStoreState): PersistedGameState {
  return {
    schemaVersion: state.schemaVersion,
    stage: state.stage,
    activeBoardTab: state.activeBoardTab,
    activeSceneId: state.activeSceneId,
    introIndex: state.introIndex,
    player: { ...state.player },
    xp: state.xp,
    level: state.level,
    coins: state.coins,
    energyPurchaseCountsByCase: { ...state.energyPurchaseCountsByCase },
    itemInventory: { ...state.itemInventory },
    selectedGameplayItemId: state.selectedGameplayItemId,
    activeTkpItemId: state.activeTkpItemId,
    economyUnlocked: state.economyUnlocked,
    energy: state.energy,
    lastRegenAt: state.lastRegenAt,
    stars: state.stars,
    totalScore: state.totalScore,
    bestScoreByScene: { ...state.bestScoreByScene },
    cumulativeScoreByScene: { ...state.cumulativeScoreByScene },
    bestStarsByScene: { ...state.bestStarsByScene },
    tkpPlayCount: state.tkpPlayCount,
    tkp2Unlocked: state.tkp2Unlocked,
    tkp3Unlocked: state.tkp3Unlocked,
    selectedTier: state.selectedTier,
    selectedPartnerId: state.selectedPartnerId,
    evidenceStates: structuredClone(state.evidenceStates),
    unlockedClueIds: [...state.unlockedClueIds],
    viewedEvidenceResultIds: [...state.viewedEvidenceResultIds],
    talkedSuspectIds: [...state.talkedSuspectIds],
    talkedPhase2SuspectIds: [...state.talkedPhase2SuspectIds],
    capturedSuspectId: state.capturedSuspectId,
    brandoFollowupCompleted: state.brandoFollowupCompleted,
    smokerClueUnlocked: state.smokerClueUnlocked,
    brandoPhase2Completed: state.brandoPhase2Completed,
    captureSessionReady: state.captureSessionReady,
    arrestPromptShown: state.arrestPromptShown,
    confessionCompleted: state.confessionCompleted,
    promotionDialogShown: state.promotionDialogShown,
    partnerCooldownUntil: { ...state.partnerCooldownUntil },
    suspectsUnlocked: state.suspectsUnlocked,
    chapterOneCompleted: state.chapterOneCompleted,
    case2Unlocked: state.case2Unlocked,
    activeCaseNumber: state.activeCaseNumber,
    showPostTkpDialog: state.showPostTkpDialog,
    postTkpDialogShown: state.postTkpDialogShown,
    showPostTkp2Dialog: state.showPostTkp2Dialog,
    postTkp2DialogShown: state.postTkp2DialogShown,
    showPostTkp3Dialog: state.showPostTkp3Dialog,
    postTkp3DialogShown: state.postTkp3DialogShown,
    announcedCheckpoints: [...state.announcedCheckpoints],
    lastTkpResult: state.lastTkpResult ? { ...state.lastTkpResult } : null,
    updatedAt: Date.now(),
  };
}

function resolveSafeResumeStage(saved: PersistedGameState): GameStage {
  if (
    saved.stage === 'TKP_COUNTDOWN' ||
    saved.stage === 'TKP_PLAY' ||
    saved.stage === 'OPENING'
  ) {
    if (saved.player?.name) return 'BOARD';
    if (saved.introIndex >= CASE_DATA.introDialogs.length) return 'PROFILE';
    return 'INTRO_DIALOG';
  }
  return saved.stage;
}

function hasRealProgress(saved: PersistedGameState): boolean {
  return (
    saved.stage !== 'OPENING' ||
    Boolean(saved.player?.name) ||
    saved.tkpPlayCount > 0 ||
    saved.introIndex > 0 ||
    saved.totalScore > 0
  );
}

function normalizeSavedState(saved: PersistedGameState, now: number): PersistedGameState {
  const regen = calculateRegeneratedEnergy(
    saved.energy,
    saved.lastRegenAt,
    now,
    GAME_CONFIG
  );
  const mergedEvidence = mergeEvidenceStates(saved.evidenceStates);
  // If old save viewed ev_koper but didn't spawn ev_robekkan_kertas, repair cleanly
  if (
    saved.viewedEvidenceResultIds?.includes('ev_koper') &&
    mergedEvidence.ev_robekkan_kertas?.status === 'uncollected'
  ) {
    mergedEvidence.ev_robekkan_kertas = {
      status: 'collected',
      startedAt: null,
      completesAt: null,
    };
  }

  const resolved = resolveCompletedAnalyses(
    mergedEvidence,
    saved.unlockedClueIds,
    now,
    CASE_DATA
  );
  const safeStage = resolveSafeResumeStage(saved);

  return {
    ...saved,
    stage: safeStage,
    activeSceneId:
      saved.activeSceneId === 'tkp-2' || saved.activeSceneId === 'tkp-3'
        ? saved.activeSceneId
        : 'tkp-1',
    xp: typeof saved.xp === 'number' ? saved.xp : 0,
    level: typeof saved.level === 'number' && saved.level >= 1 ? saved.level : 1,
    coins: typeof saved.coins === 'number' ? saved.coins : 0,
    energyPurchaseCountsByCase: saved.energyPurchaseCountsByCase ?? {},
    itemInventory: {
      vision: saved.itemInventory?.vision ?? 0,
      score_x6: saved.itemInventory?.score_x6 ?? 0,
      double_coins: saved.itemInventory?.double_coins ?? 0,
    },
    selectedGameplayItemId: saved.selectedGameplayItemId ?? null,
    activeTkpItemId: null,
    economyUnlocked: Boolean(saved.economyUnlocked),
    cumulativeScoreByScene: saved.cumulativeScoreByScene ?? {},
    tkp3Unlocked: Boolean(saved.tkp3Unlocked),
    energy: regen.energy,
    lastRegenAt: regen.lastRegenAt,
    evidenceStates: resolved.nextStates,
    unlockedClueIds: resolved.nextUnlockedClueIds,
    viewedEvidenceResultIds: saved.viewedEvidenceResultIds ?? [],
    talkedSuspectIds: saved.talkedSuspectIds ?? [],
    talkedPhase2SuspectIds: saved.talkedPhase2SuspectIds ?? [],
    capturedSuspectId: saved.capturedSuspectId ?? null,
    brandoFollowupCompleted: Boolean(saved.brandoFollowupCompleted),
    smokerClueUnlocked: Boolean(saved.smokerClueUnlocked),
    brandoPhase2Completed: Boolean(saved.brandoPhase2Completed),
    captureSessionReady: Boolean(saved.captureSessionReady),
    arrestPromptShown: Boolean(saved.arrestPromptShown),
    confessionCompleted: Boolean(saved.confessionCompleted),
    promotionDialogShown: Boolean(saved.promotionDialogShown),
    partnerCooldownUntil: prunePartnerCooldowns(saved.partnerCooldownUntil, now),
    case2Unlocked: Boolean(saved.case2Unlocked),
    activeCaseNumber: saved.case2Unlocked && saved.activeCaseNumber === 2 ? 2 : 1,
    showPostTkpDialog: Boolean(saved.showPostTkpDialog),
    postTkpDialogShown: Boolean(saved.postTkpDialogShown),
    showPostTkp2Dialog: Boolean(saved.showPostTkp2Dialog),
    postTkp2DialogShown: Boolean(saved.postTkp2DialogShown),
    showPostTkp3Dialog: Boolean(saved.showPostTkp3Dialog),
    postTkp3DialogShown: Boolean(saved.postTkp3DialogShown),
    announcedCheckpoints: saved.announcedCheckpoints ?? [],
  };
}

function hydrateInitialState(): {
  persisted: PersistedGameState;
  hasSavedProgress: boolean;
} {
  const saved = loadAutosave(GAME_CONFIG.saveSchemaVersion);
  if (saved && hasRealProgress(saved)) {
    return {
      persisted: normalizeSavedState(saved, Date.now()),
      hasSavedProgress: true,
    };
  }
  return {
    persisted: createInitialGameState(CASE_DATA, GAME_CONFIG),
    hasSavedProgress: false,
  };
}

const initialHydrated = hydrateInitialState();

export const useGameStore = create<GameStoreState>((set, get) => ({
  ...initialHydrated.persisted,
  hasSavedProgress: initialHydrated.hasSavedProgress,
  audioMuted: false,
  audioUnlocked: false,
  devCheckpoints: import.meta.env.DEV ? listDevCheckpoints() : [],
  errorBanner: null,
  focusedLabEvidenceId: null,
  activeCheckpointOverlay: null,

  unlockAudio: () => {
    gameAudio.unlockAndStart();
    set({ audioUnlocked: true });
  },

  toggleMute: () => {
    const nextMuted = !get().audioMuted;
    gameAudio.setMuted(nextMuted);
    set({ audioMuted: nextMuted });
  },

  startFromOpening: (resumeIfSaved = true) => {
    gameAudio.unlockAndStart();
    gameAudio.playSfx('click');

    if (resumeIfSaved) {
      const saved = loadAutosave(GAME_CONFIG.saveSchemaVersion);
      if (saved && hasRealProgress(saved)) {
        const restored = normalizeSavedState(saved, Date.now());
        saveAutosave(restored);
        set({
          ...restored,
          hasSavedProgress: true,
          audioUnlocked: true,
          activeCheckpointOverlay: null,
          errorBanner: null,
        });
        return;
      }
    }

    clearAutosave();
    const fresh = createInitialGameState(CASE_DATA, GAME_CONFIG);
    fresh.stage = 'INTRO_DIALOG';
    saveAutosave(fresh);
    set({
      ...fresh,
      hasSavedProgress: true,
      audioUnlocked: true,
      activeCheckpointOverlay: null,
      focusedLabEvidenceId: null,
      errorBanner: null,
    });
  },

  returnToOpeningMenu: () => {
    gameAudio.playSfx('click');
    const state = get();
    if (state.stage !== 'OPENING') {
      const snapshot = toPersistedSnapshot(state);
      if (snapshot.stage === 'TKP_COUNTDOWN' || snapshot.stage === 'TKP_PLAY') {
        snapshot.stage = 'BOARD';
      }
      saveAutosave(snapshot);
    }
    set({
      stage: 'OPENING',
      hasSavedProgress: true,
      activeCheckpointOverlay: null,
    });
  },

  advanceIntroDialog: () => {
    gameAudio.playSfx('click');
    const state = get();
    const nextIndex = state.introIndex + 1;
    if (nextIndex < CASE_DATA.introDialogs.length) {
      const updated = { ...toPersistedSnapshot(state), introIndex: nextIndex };
      saveAutosave(updated);
      set({ introIndex: nextIndex, updatedAt: updated.updatedAt });
    } else {
      const nextStage: GameStage = state.player.name ? 'BOARD' : 'PROFILE';
      const updated = { ...toPersistedSnapshot(state), stage: nextStage };
      saveAutosave(updated);
      set({ stage: nextStage, updatedAt: updated.updatedAt });
    }
  },

  submitPlayerProfile: (name: string) => {
    gameAudio.unlockAndStart();
    gameAudio.playSfx('star');
    const trimmed = name.trim() || 'Aditya Pratama';
    const state = get();
    const updated: PersistedGameState = {
      ...toPersistedSnapshot(state),
      player: {
        name: trimmed,
        rank: GAME_CONFIG.initialRank,
      },
      stage: 'BOARD',
      activeBoardTab: 'tkp',
    };
    saveAutosave(updated);
    set({ ...updated, hasSavedProgress: true, audioUnlocked: true });
  },

  setBoardTab: (tab: BoardTab) => {
    gameAudio.playSfx('click');
    const updated = { ...toPersistedSnapshot(get()), activeBoardTab: tab };
    saveAutosave(updated);
    set({ activeBoardTab: tab, updatedAt: updated.updatedAt });
  },

  openEvidenceInLab: (evidenceId: string) => {
    gameAudio.playSfx('click');
    const updated = { ...toPersistedSnapshot(get()), activeBoardTab: 'lab' as BoardTab };
    saveAutosave(updated);
    set({
      activeBoardTab: 'lab',
      focusedLabEvidenceId: evidenceId,
      updatedAt: updated.updatedAt,
    });
  },

  setFocusedLabEvidenceId: (evidenceId: string | null) => {
    set({ focusedLabEvidenceId: evidenceId });
  },

  setStage: (stage: GameStage) => {
    gameAudio.playSfx('click');
    const updated = { ...toPersistedSnapshot(get()), stage };
    saveAutosave(updated);
    set({ stage, updatedAt: updated.updatedAt });
  },

  setSelectedTier: (tierStar: number) => {
    gameAudio.playSfx('click');
    const updated = { ...toPersistedSnapshot(get()), selectedTier: tierStar };
    saveAutosave(updated);
    set({ selectedTier: tierStar, updatedAt: updated.updatedAt });
  },

  setSelectedPartner: (partnerId: CharacterId) => {
    gameAudio.playSfx('click');
    const updated = { ...toPersistedSnapshot(get()), selectedPartnerId: partnerId };
    saveAutosave(updated);
    set({ selectedPartnerId: partnerId, updatedAt: updated.updatedAt });
  },

  tickTimers: (now = Date.now()) => {
    const state = get();
    const regen = calculateRegeneratedEnergy(
      state.energy,
      state.lastRegenAt,
      now,
      GAME_CONFIG
    );
    const analysis = resolveCompletedAnalyses(
      state.evidenceStates,
      state.unlockedClueIds,
      now,
      CASE_DATA
    );

    const energyChanged =
      regen.energy !== state.energy || regen.lastRegenAt !== state.lastRegenAt;
    const clueChanged = analysis.newlyUnlockedClueIds.length > 0;
    const analysisChanged = Object.keys(analysis.nextStates).some(
      (id) => analysis.nextStates[id].status !== state.evidenceStates[id]?.status
    );

    const prunedCooldowns = prunePartnerCooldowns(state.partnerCooldownUntil, now);
    const cooldownChanged =
      Object.keys(prunedCooldowns).length !==
      Object.keys(state.partnerCooldownUntil ?? {}).length;

    if (clueChanged) {
      gameAudio.playSfx('clueUnlock');
    }

    if (energyChanged || analysisChanged || clueChanged || cooldownChanged) {
      const updated: PersistedGameState = {
        ...toPersistedSnapshot(state),
        energy: regen.energy,
        lastRegenAt: regen.lastRegenAt,
        evidenceStates: analysis.nextStates,
        unlockedClueIds: analysis.nextUnlockedClueIds,
        partnerCooldownUntil: prunedCooldowns,
      };
      saveAutosave(updated);
      set({
        energy: regen.energy,
        lastRegenAt: regen.lastRegenAt,
        evidenceStates: analysis.nextStates,
        unlockedClueIds: analysis.nextUnlockedClueIds,
        partnerCooldownUntil: prunedCooldowns,
        updatedAt: updated.updatedAt,
      });
    }
  },

  launchTkpWithCountdown: (sceneId = 'tkp-1') => {
    const state = get();
    const now = Date.now();
    const partnerCooldownExpiry =
      state.selectedPartnerId !== 'ferdy'
        ? state.partnerCooldownUntil?.[state.selectedPartnerId] ?? 0
        : 0;
    if (partnerCooldownExpiry > now) {
      gameAudio.playSfx('wrong');
      set({
        errorBanner:
          'Partner ini sedang masa cooldown 2 menit. Pilih Ferdy Irwan atau tunggu cooldown selesai.',
      });
      return false;
    }

    const currentSceneStars = Math.max(
      state.bestStarsByScene[sceneId] ?? 0,
      calculateStarsFromScore(state.cumulativeScoreByScene[sceneId] ?? 0, GAME_CONFIG)
    );
    const requiredEnergyCost = getTkpEnergyCost(currentSceneStars, GAME_CONFIG);

    const regen = calculateRegeneratedEnergy(
      state.energy,
      state.lastRegenAt,
      now,
      GAME_CONFIG
    );
    if (!canEnterTkp(regen.energy, GAME_CONFIG, requiredEnergyCost)) {
      gameAudio.playSfx('wrong');
      set({
        energy: regen.energy,
        lastRegenAt: regen.lastRegenAt,
        errorBanner: `Energi tidak mencukupi (butuh ${requiredEnergyCost} energi). Tunggu regenerasi 30 detik per poin.`,
      });
      return false;
    }

    const consumed = consumeEnergyForTkp(
      regen.energy,
      regen.lastRegenAt,
      now,
      GAME_CONFIG,
      requiredEnergyCost
    );
    if (!consumed.ok) return false;

    gameAudio.playSfx('click');
    const autoTier = Math.min(5, Math.max(1, currentSceneStars + 1));

    let usedItemId: GameplayItemId | null = null;
    const nextInventory = { ...state.itemInventory };
    let nextSelectedItemId = state.selectedGameplayItemId;
    if (state.economyUnlocked && state.selectedGameplayItemId) {
      const count = nextInventory[state.selectedGameplayItemId] ?? 0;
      if (count > 0) {
        usedItemId = state.selectedGameplayItemId;
        nextInventory[usedItemId] = count - 1;
        if (nextInventory[usedItemId] <= 0) {
          nextSelectedItemId = null;
        }
      } else {
        nextSelectedItemId = null;
      }
    }

    const updated: PersistedGameState = {
      ...toPersistedSnapshot(state),
      activeSceneId: sceneId,
      energy: consumed.energy,
      lastRegenAt: consumed.lastRegenAt,
      selectedTier: autoTier,
      stage: 'TKP_COUNTDOWN',
      tkpPlayCount: state.tkpPlayCount + 1,
      itemInventory: nextInventory,
      selectedGameplayItemId: nextSelectedItemId,
      activeTkpItemId: usedItemId,
    };
    saveAutosave(updated);
    set({
      activeSceneId: sceneId,
      energy: consumed.energy,
      lastRegenAt: consumed.lastRegenAt,
      selectedTier: autoTier,
      stage: 'TKP_COUNTDOWN',
      tkpPlayCount: updated.tkpPlayCount,
      itemInventory: nextInventory,
      selectedGameplayItemId: nextSelectedItemId,
      activeTkpItemId: usedItemId,
      errorBanner: null,
      updatedAt: updated.updatedAt,
    });
    return true;
  },

  beginTkpGameplayAfterCountdown: () => {
    const state = get();
    const updated: PersistedGameState = {
      ...toPersistedSnapshot(state),
      stage: 'TKP_PLAY',
    };
    saveAutosave(updated);
    set({ stage: 'TKP_PLAY', updatedAt: updated.updatedAt });
  },

  recordTkpCompletion: (params, collectedStoryKeys) => {
    const state = get();
    const sceneId = state.activeSceneId ?? 'tkp-1';
    const usedItemId = state.activeTkpItemId ?? null;
    let totalSessionScore =
      params.itemScore +
      params.speedBonus +
      params.partnerAssistBonus +
      params.itemBonus;
    let partnerBonusNote: string | undefined;

    if (state.selectedPartnerId === 'ferdy' && Math.random() < 0.25) {
      totalSessionScore *= 2;
      partnerBonusNote = 'Efek Ferdy Irwan aktif: Skor akhir dikali ×2!';
    } else if (state.selectedPartnerId === 'tear') {
      partnerBonusNote = 'Efek Dr. Tear .TA: Bonus waktu cepat +25%.';
    } else if (state.selectedPartnerId === 'gheeia') {
      partnerBonusNote = 'Efek Dr. Gheeia: Skor temuan benda +20%.';
    } else if (state.selectedPartnerId === 'lissio') {
      partnerBonusNote = 'Efek Lissio: Jendela combo +1,5 detik.';
    } else if (state.selectedPartnerId === 'tegy') {
      partnerBonusNote = 'Efek Tegy: Combo awal dimulai dari ×3.';
    }

    const prevBestScore = state.bestScoreByScene[sceneId] ?? 0;
    const prevCumulative = state.cumulativeScoreByScene[sceneId] ?? 0;
    const nextCumulative = prevCumulative + totalSessionScore;
    const prevStarsForScene = state.bestStarsByScene[sceneId] ?? 0;
    const totalSceneStars = calculateStarsFromScore(nextCumulative, GAME_CONFIG);
    const newlyEarnedStars = Math.max(0, totalSceneStars - prevStarsForScene);
    const isNewBestScore = totalSessionScore > prevBestScore;

    const xpEarned = state.economyUnlocked
      ? calculateXpEarnedFromScore(totalSessionScore)
      : 0;
    const coinsEarned = state.economyUnlocked
      ? calculateCoinsEarnedFromScore(
          totalSessionScore,
          usedItemId === 'double_coins'
        )
      : 0;
    const xpProgress = state.economyUnlocked
      ? applyXpGain(state.level, state.xp, xpEarned)
      : { level: state.level, xp: state.xp, leveledUp: false };

    const evResult = collectEvidenceByStoryKeys(
      state.evidenceStates,
      collectedStoryKeys,
      CASE_DATA
    );

    if (newlyEarnedStars > 0) {
      gameAudio.playSfx('star');
    } else {
      gameAudio.playSfx('labComplete');
    }

    const summary: TkpSessionSummary = {
      sceneId,
      tierStar: params.tierStar,
      itemScore: params.itemScore,
      speedBonus: params.speedBonus,
      partnerAssistBonus: params.partnerAssistBonus,
      itemBonus: params.itemBonus,
      score: totalSessionScore,
      cumulativeScore: nextCumulative,
      totalSceneStars,
      newlyEarnedStars,
      starsEarned: newlyEarnedStars,
      isNewBestScore,
      foundCount: params.foundCount,
      totalCount: params.totalCount,
      wrongClicks: params.wrongClicks,
      maxMultiplier: params.maxMultiplier,
      elapsedSeconds: params.elapsedSeconds,
      newlyCollectedEvidenceIds: evResult.newlyCollectedIds,
      partnerBonusNote,
      xpEarned,
      coinsEarned,
      leveledUpFrom: xpProgress.leveledUp ? state.level : undefined,
      leveledUpTo: xpProgress.leveledUp ? xpProgress.level : undefined,
      usedGameplayItemId: usedItemId,
    };

    const now = Date.now();
    const nextCooldowns = prunePartnerCooldowns(state.partnerCooldownUntil, now);
    if (state.selectedPartnerId !== 'ferdy') {
      nextCooldowns[state.selectedPartnerId] = now + PARTNER_COOLDOWN_MS;
    }

    const updated: PersistedGameState = {
      ...toPersistedSnapshot(state),
      stars: state.stars + newlyEarnedStars,
      totalScore: state.totalScore + totalSessionScore,
      xp: xpProgress.xp,
      level: xpProgress.level,
      coins: state.coins + coinsEarned,
      activeTkpItemId: null,
      bestScoreByScene: {
        ...state.bestScoreByScene,
        [sceneId]: Math.max(prevBestScore, totalSessionScore),
      },
      cumulativeScoreByScene: {
        ...state.cumulativeScoreByScene,
        [sceneId]: nextCumulative,
      },
      bestStarsByScene: {
        ...state.bestStarsByScene,
        [sceneId]: totalSceneStars,
      },
      evidenceStates: evResult.nextStates,
      partnerCooldownUntil: nextCooldowns,
      lastTkpResult: summary,
    };
    saveAutosave(updated);
    set({
      stars: updated.stars,
      totalScore: updated.totalScore,
      xp: updated.xp,
      level: updated.level,
      coins: updated.coins,
      activeTkpItemId: null,
      bestScoreByScene: updated.bestScoreByScene,
      cumulativeScoreByScene: updated.cumulativeScoreByScene,
      bestStarsByScene: updated.bestStarsByScene,
      evidenceStates: updated.evidenceStates,
      partnerCooldownUntil: nextCooldowns,
      lastTkpResult: summary,
      updatedAt: updated.updatedAt,
    });
    return summary;
  },

  returnToBoardFromTkp: () => {
    gameAudio.playSfx('click');
    const state = get();
    const activeSceneId = state.activeSceneId ?? 'tkp-1';
    const shouldTriggerPostTkpDialog =
      activeSceneId === 'tkp-1' &&
      Boolean(state.lastTkpResult) &&
      !state.postTkpDialogShown;

    const koperCollected =
      (state.evidenceStates?.ev_koper?.status ?? 'uncollected') !== 'uncollected';
    const shouldTriggerPostTkp2Dialog =
      activeSceneId === 'tkp-2' &&
      koperCollected &&
      !state.postTkp2DialogShown;

    const tongkatCollected =
      (state.evidenceStates?.ev_tongkat_bisbol?.status ?? 'uncollected') !== 'uncollected';
    const shouldTriggerPostTkp3Dialog =
      activeSceneId === 'tkp-3' &&
      tongkatCollected &&
      !state.postTkp3DialogShown;

    const updated: PersistedGameState = {
      ...toPersistedSnapshot(state),
      stage: 'BOARD',
      activeBoardTab: 'tkp',
      activeTkpItemId: null,
      showPostTkpDialog: shouldTriggerPostTkpDialog ? true : state.showPostTkpDialog,
      postTkpDialogShown: shouldTriggerPostTkpDialog ? true : state.postTkpDialogShown,
      showPostTkp2Dialog: shouldTriggerPostTkp2Dialog ? true : state.showPostTkp2Dialog,
      postTkp2DialogShown: shouldTriggerPostTkp2Dialog ? true : state.postTkp2DialogShown,
      showPostTkp3Dialog: shouldTriggerPostTkp3Dialog ? true : state.showPostTkp3Dialog,
      postTkp3DialogShown: shouldTriggerPostTkp3Dialog ? true : state.postTkp3DialogShown,
    };
    saveAutosave(updated);
    set({
      stage: 'BOARD',
      activeBoardTab: 'tkp',
      activeTkpItemId: null,
      showPostTkpDialog: updated.showPostTkpDialog,
      postTkpDialogShown: updated.postTkpDialogShown,
      showPostTkp2Dialog: updated.showPostTkp2Dialog,
      postTkp2DialogShown: updated.postTkp2DialogShown,
      showPostTkp3Dialog: updated.showPostTkp3Dialog,
      postTkp3DialogShown: updated.postTkp3DialogShown,
      updatedAt: updated.updatedAt,
    });
  },

  dismissPostTkpDialog: () => {
    gameAudio.playSfx('click');
    const state = get();
    const updated: PersistedGameState = {
      ...toPersistedSnapshot(state),
      showPostTkpDialog: false,
      postTkpDialogShown: true,
    };
    saveAutosave(updated);
    set({
      showPostTkpDialog: false,
      postTkpDialogShown: true,
      updatedAt: updated.updatedAt,
    });
    get().triggerCheckpointOverlay('cp_tkp1_initial');
  },

  dismissPostTkp2Dialog: () => {
    gameAudio.playSfx('click');
    const state = get();
    const updated: PersistedGameState = {
      ...toPersistedSnapshot(state),
      showPostTkp2Dialog: false,
      postTkp2DialogShown: true,
    };
    saveAutosave(updated);
    set({
      showPostTkp2Dialog: false,
      postTkp2DialogShown: true,
      updatedAt: updated.updatedAt,
    });
    get().triggerCheckpointOverlay('cp_tkp2_koper');
  },

  dismissPostTkp3Dialog: () => {
    gameAudio.playSfx('click');
    const state = get();
    const updated: PersistedGameState = {
      ...toPersistedSnapshot(state),
      showPostTkp3Dialog: false,
      postTkp3DialogShown: true,
    };
    saveAutosave(updated);
    set({
      showPostTkp3Dialog: false,
      postTkp3DialogShown: true,
      updatedAt: updated.updatedAt,
    });
    get().triggerCheckpointOverlay('cp_tkp3_tongkat');
  },

  triggerCheckpointOverlay: (checkpointId: string) => {
    const state = get();
    const milestone = CHAPTER_ONE_CHECKPOINTS[checkpointId];
    if (!milestone) return;
    if (state.announcedCheckpoints.includes(checkpointId)) return;

    const nextPercent = calculateCaseProgressPercent({
      postTkpDialogShown: state.postTkpDialogShown,
      postTkp2DialogShown: state.postTkp2DialogShown,
      postTkp3DialogShown: state.postTkp3DialogShown,
      viewedEvidenceResultIds: state.viewedEvidenceResultIds,
      talkedSuspectIds: state.talkedSuspectIds,
      talkedPhase2SuspectIds: state.talkedPhase2SuspectIds,
      smokerClueUnlocked: state.smokerClueUnlocked,
      tkp3Unlocked: state.tkp3Unlocked,
      capturedSuspectId: state.capturedSuspectId,
    });
    const prevPercent = Math.max(0, nextPercent - milestone.weight);
    const nextAnnounced = [...state.announcedCheckpoints, checkpointId];

    const updated: PersistedGameState = {
      ...toPersistedSnapshot(state),
      announcedCheckpoints: nextAnnounced,
    };
    saveAutosave(updated);
    gameAudio.playSfx('clueUnlock');
    set({
      announcedCheckpoints: nextAnnounced,
      activeCheckpointOverlay: {
        id: milestone.id,
        chapterNumber: CASE_DATA.chapter,
        chapterTitle: CASE_DATA.title,
        milestoneLabel: milestone.label,
        milestoneDetail: milestone.detail,
        prevPercent,
        nextPercent,
        deltaPercent: milestone.weight,
      },
      updatedAt: updated.updatedAt,
    });
  },

  dismissCheckpointOverlay: () => {
    gameAudio.playSfx('click');
    set({ activeCheckpointOverlay: null });
  },

  addEnergyPack: (amount: number) => {
    const state = get();
    const now = Date.now();
    const nextEnergy = Math.min(GAME_CONFIG.economy.maxEnergy, state.energy + amount);
    gameAudio.playSfx('star');
    const updated: PersistedGameState = {
      ...toPersistedSnapshot(state),
      energy: nextEnergy,
      lastRegenAt: now,
    };
    saveAutosave(updated);
    set({
      energy: nextEnergy,
      lastRegenAt: now,
      errorBanner: null,
      updatedAt: updated.updatedAt,
    });
  },

  buyEnergyPackWithCoins: (caseId: string, packId: EnergyPackDef['id']) => {
    const state = get();
    const pack = ENERGY_SHOP_PACKS.find((p) => p.id === packId);
    if (!pack) return { ok: false, reason: 'invalid_pack' };

    const now = Date.now();
    const regen = calculateRegeneratedEnergy(
      state.energy,
      state.lastRegenAt,
      now,
      GAME_CONFIG
    );
    if (regen.energy >= GAME_CONFIG.economy.maxEnergy) {
      gameAudio.playSfx('wrong');
      set({
        energy: regen.energy,
        lastRegenAt: regen.lastRegenAt,
        errorBanner: 'Energi sudah penuh (150/150).',
      });
      return { ok: false, reason: 'energy_full' };
    }

    const currentCount = state.energyPurchaseCountsByCase?.[caseId] ?? 0;
    const price = getEscalatedEnergyPackPrice(pack.basePrice, currentCount);
    if (state.coins < price) {
      gameAudio.playSfx('wrong');
      set({
        errorBanner: `Koin tidak cukup (butuh ${price.toLocaleString('id-ID')} Koin).`,
      });
      return { ok: false, reason: 'insufficient_coins' };
    }

    gameAudio.playSfx('star');
    const nextEnergy = Math.min(
      GAME_CONFIG.economy.maxEnergy,
      regen.energy + pack.amount
    );
    const nextCoins = state.coins - price;
    const nextCounts = {
      ...state.energyPurchaseCountsByCase,
      [caseId]: currentCount + 1,
    };
    const updated: PersistedGameState = {
      ...toPersistedSnapshot(state),
      energy: nextEnergy,
      lastRegenAt: now,
      coins: nextCoins,
      energyPurchaseCountsByCase: nextCounts,
    };
    saveAutosave(updated);
    set({
      energy: nextEnergy,
      lastRegenAt: now,
      coins: nextCoins,
      energyPurchaseCountsByCase: nextCounts,
      errorBanner: null,
      updatedAt: updated.updatedAt,
    });
    return { ok: true };
  },

  buyGameplayItem: (itemId: GameplayItemId) => {
    const state = get();
    const item = getGameplayItemDef(itemId);
    if (state.coins < item.price) {
      gameAudio.playSfx('wrong');
      set({
        errorBanner: `Koin tidak cukup untuk membeli ${item.name} (butuh ${item.price} Koin).`,
      });
      return { ok: false, reason: 'insufficient_coins' };
    }
    gameAudio.playSfx('star');
    const nextCoins = state.coins - item.price;
    const nextInventory = {
      ...state.itemInventory,
      [itemId]: (state.itemInventory?.[itemId] ?? 0) + 1,
    };
    const nextSelected = state.selectedGameplayItemId ?? itemId;
    const updated: PersistedGameState = {
      ...toPersistedSnapshot(state),
      coins: nextCoins,
      itemInventory: nextInventory,
      selectedGameplayItemId: nextSelected,
    };
    saveAutosave(updated);
    set({
      coins: nextCoins,
      itemInventory: nextInventory,
      selectedGameplayItemId: nextSelected,
      errorBanner: null,
      updatedAt: updated.updatedAt,
    });
    return { ok: true };
  },

  setSelectedGameplayItem: (itemId: GameplayItemId | null) => {
    const state = get();
    if (itemId !== null && (state.itemInventory?.[itemId] ?? 0) <= 0) {
      return;
    }
    gameAudio.playSfx('click');
    const updated: PersistedGameState = {
      ...toPersistedSnapshot(state),
      selectedGameplayItemId: itemId,
    };
    saveAutosave(updated);
    set({
      selectedGameplayItemId: itemId,
      updatedAt: updated.updatedAt,
    });
  },

  beginEvidenceAnalysis: (evidenceId: string) => {
    const state = get();
    const now = Date.now();
    const res = startEvidenceAnalysis(
      state.evidenceStates,
      evidenceId,
      state.stars,
      now,
      CASE_DATA,
      GAME_CONFIG
    );

    if (!res.ok) {
      gameAudio.playSfx('wrong');
      const msg =
        res.reason === 'insufficient_stars'
          ? 'Bintang tidak cukup untuk memeriksa bukti ini. Kumpulkan bintang di TKP.'
          : 'Bukti belum ditemukan di TKP.';
      set({ errorBanner: msg });
      return { ok: false, reason: res.reason };
    }

    gameAudio.playSfx('click');
    const updated: PersistedGameState = {
      ...toPersistedSnapshot(state),
      stars: res.nextStars,
      evidenceStates: res.nextStates,
    };
    saveAutosave(updated);
    set({
      stars: res.nextStars,
      evidenceStates: res.nextStates,
      errorBanner: null,
      updatedAt: updated.updatedAt,
    });
    return { ok: true };
  },

  markEvidenceResultViewed: (evidenceId: string) => {
    const state = get();
    const nextViewed = state.viewedEvidenceResultIds.includes(evidenceId)
      ? state.viewedEvidenceResultIds
      : [...state.viewedEvidenceResultIds, evidenceId];

    const nextEvidenceStates = { ...state.evidenceStates };
    // Examining Koper reveals the hidden Tumpukkan Robekkan Kertas for immediate Lab analysis
    if (
      evidenceId === 'ev_koper' &&
      (!nextEvidenceStates.ev_robekkan_kertas ||
        nextEvidenceStates.ev_robekkan_kertas.status === 'uncollected')
    ) {
      nextEvidenceStates.ev_robekkan_kertas = {
        status: 'collected',
        startedAt: null,
        completesAt: null,
      };
    }

    const updated: PersistedGameState = {
      ...toPersistedSnapshot(state),
      viewedEvidenceResultIds: nextViewed,
      evidenceStates: nextEvidenceStates,
    };
    saveAutosave(updated);
    set({
      viewedEvidenceResultIds: nextViewed,
      evidenceStates: nextEvidenceStates,
      updatedAt: updated.updatedAt,
    });
  },

  interrogateSuspect: (suspectId: SuspectId) => {
    const state = get();
    const alreadyTalked = state.talkedSuspectIds.includes(suspectId);
    if (alreadyTalked) {
      gameAudio.playSfx('click');
      return { ok: true, isReplay: true };
    }
    if (state.stars < 1) {
      gameAudio.playSfx('wrong');
      set({
        errorBanner:
          'Bintang tidak cukup untuk mengajak bicara tersangka (butuh 1★).',
      });
      return { ok: false, reason: 'insufficient_stars' };
    }
    gameAudio.playSfx('clueUnlock');
    const nextStars = state.stars - 1;
    const nextTalked = [...state.talkedSuspectIds, suspectId];
    const updated: PersistedGameState = {
      ...toPersistedSnapshot(state),
      stars: nextStars,
      talkedSuspectIds: nextTalked,
    };
    saveAutosave(updated);
    set({
      stars: nextStars,
      talkedSuspectIds: nextTalked,
      errorBanner: null,
      updatedAt: updated.updatedAt,
    });
    return { ok: true, isReplay: false };
  },

  interrogateSuspectPhase2: (suspectId: SuspectId) => {
    const state = get();
    const alreadyTalked = state.talkedPhase2SuspectIds.includes(suspectId);
    if (alreadyTalked) {
      gameAudio.playSfx('click');
      return { ok: true, isReplay: true };
    }
    if (state.stars < 1) {
      gameAudio.playSfx('wrong');
      set({
        errorBanner:
          'Bintang tidak cukup untuk menemui tersangka lagi (butuh 1★).',
      });
      return { ok: false, reason: 'insufficient_stars' };
    }
    gameAudio.playSfx('clueUnlock');
    const nextStars = state.stars - 1;
    const nextTalkedPhase2 = [...state.talkedPhase2SuspectIds, suspectId];
    const updated: PersistedGameState = {
      ...toPersistedSnapshot(state),
      stars: nextStars,
      talkedPhase2SuspectIds: nextTalkedPhase2,
    };
    saveAutosave(updated);
    set({
      stars: nextStars,
      talkedPhase2SuspectIds: nextTalkedPhase2,
      errorBanner: null,
      updatedAt: updated.updatedAt,
    });
    return { ok: true, isReplay: false };
  },

  captureSuspect: (suspectId: SuspectId) => {
    const state = get();
    if (state.stars < 1) {
      gameAudio.playSfx('wrong');
      set({
        errorBanner: 'Bintang tidak cukup untuk menangkap tersangka (butuh 1★).',
      });
      return { ok: false, reason: 'insufficient_stars' };
    }
    const suspect = CASE_DATA.suspects.find((s) => s.id === suspectId);
    const isCorrect = Boolean(suspect?.isCulprit);
    const nextStars = state.stars - 1;

    if (isCorrect) {
      gameAudio.playSfx('star');
      const updated: PersistedGameState = {
        ...toPersistedSnapshot(state),
        stars: nextStars,
        capturedSuspectId: suspectId,
        tkp2Unlocked: true,
        tkp3Unlocked: true,
      };
      saveAutosave(updated);
      set({
        stars: nextStars,
        capturedSuspectId: suspectId,
        tkp2Unlocked: true,
        tkp3Unlocked: true,
        errorBanner: null,
        updatedAt: updated.updatedAt,
      });
      return { ok: true, isCorrect: true };
    }

    gameAudio.playSfx('wrong');
    const updated: PersistedGameState = {
      ...toPersistedSnapshot(state),
      stars: nextStars,
    };
    saveAutosave(updated);
    set({
      stars: nextStars,
      errorBanner: null,
      updatedAt: updated.updatedAt,
    });
    return { ok: true, isCorrect: false };
  },

  unlockSuspectsAndView: () => {
    gameAudio.playSfx('clueUnlock');
    const state = get();
    const updated: PersistedGameState = {
      ...toPersistedSnapshot(state),
      suspectsUnlocked: true,
      activeBoardTab: 'suspects',
    };
    saveAutosave(updated);
    set({
      suspectsUnlocked: true,
      activeBoardTab: 'suspects',
      updatedAt: updated.updatedAt,
    });
  },

  unlockTkp2LahanSawit: () => {
    const state = get();
    if (state.tkp2Unlocked) return;
    gameAudio.playSfx('clueUnlock');
    const updated: PersistedGameState = {
      ...toPersistedSnapshot(state),
      tkp2Unlocked: true,
    };
    saveAutosave(updated);
    set({
      tkp2Unlocked: true,
      updatedAt: updated.updatedAt,
    });
  },

  completeBrandoFollowup: () => {
    gameAudio.playSfx('clueUnlock');
    const state = get();
    const updated: PersistedGameState = {
      ...toPersistedSnapshot(state),
      tkp2Unlocked: true,
      brandoFollowupCompleted: true,
      activeBoardTab: 'tkp',
    };
    saveAutosave(updated);
    set({
      tkp2Unlocked: true,
      brandoFollowupCompleted: true,
      activeBoardTab: 'tkp',
      updatedAt: updated.updatedAt,
    });
  },

  unlockSmokerClue: () => {
    gameAudio.playSfx('clueUnlock');
    const state = get();
    const updated: PersistedGameState = {
      ...toPersistedSnapshot(state),
      smokerClueUnlocked: true,
      activeBoardTab: 'suspects',
    };
    saveAutosave(updated);
    set({
      smokerClueUnlocked: true,
      activeBoardTab: 'suspects',
      updatedAt: updated.updatedAt,
    });
  },

  completeBrandoPhase2Followup: () => {
    gameAudio.playSfx('clueUnlock');
    const state = get();
    const updated: PersistedGameState = {
      ...toPersistedSnapshot(state),
      brandoPhase2Completed: true,
      tkp3Unlocked: true,
      activeBoardTab: 'tkp',
    };
    saveAutosave(updated);
    set({
      brandoPhase2Completed: true,
      tkp3Unlocked: true,
      activeBoardTab: 'tkp',
      updatedAt: updated.updatedAt,
    });
  },

  markArrestPromptShown: () => {
    gameAudio.playSfx('clueUnlock');
    const state = get();
    const updated: PersistedGameState = {
      ...toPersistedSnapshot(state),
      arrestPromptShown: true,
      captureSessionReady: true,
      activeBoardTab: 'suspects',
    };
    saveAutosave(updated);
    set({
      arrestPromptShown: true,
      captureSessionReady: true,
      activeBoardTab: 'suspects',
      updatedAt: updated.updatedAt,
    });
  },

  completeConfession: () => {
    gameAudio.playSfx('clueUnlock');
    const state = get();
    const updated: PersistedGameState = {
      ...toPersistedSnapshot(state),
      confessionCompleted: true,
      chapterOneCompleted: true,
      activeBoardTab: 'tkp',
    };
    saveAutosave(updated);
    set({
      confessionCompleted: true,
      chapterOneCompleted: true,
      activeBoardTab: 'tkp',
      updatedAt: updated.updatedAt,
    });
  },

  completePromotionIntro: () => {
    gameAudio.playSfx('star');
    const state = get();
    const updated: PersistedGameState = {
      ...toPersistedSnapshot(state),
      player: {
        ...state.player,
        rank: PROMOTED_RANK_AFTER_CASE_1,
      },
      economyUnlocked: true,
      promotionDialogShown: true,
    };
    saveAutosave(updated);
    set({
      player: updated.player,
      economyUnlocked: true,
      promotionDialogShown: true,
      updatedAt: updated.updatedAt,
    });
  },

  markPartnerCooldown: (partnerId: CharacterId) => {
    if (partnerId === 'ferdy') return;
    const state = get();
    const now = Date.now();
    const nextCooldowns = prunePartnerCooldowns(state.partnerCooldownUntil, now);
    nextCooldowns[partnerId] = now + PARTNER_COOLDOWN_MS;
    const updated: PersistedGameState = {
      ...toPersistedSnapshot(state),
      partnerCooldownUntil: nextCooldowns,
    };
    saveAutosave(updated);
    set({
      partnerCooldownUntil: nextCooldowns,
      updatedAt: updated.updatedAt,
    });
  },

  completeChapterOne: () => {
    gameAudio.playSfx('star');
    const state = get();
    const updated: PersistedGameState = {
      ...toPersistedSnapshot(state),
      chapterOneCompleted: true,
      tkp2Unlocked: true,
      activeBoardTab: 'tkp',
    };
    saveAutosave(updated);
    set({
      chapterOneCompleted: true,
      tkp2Unlocked: true,
      activeBoardTab: 'tkp',
      updatedAt: updated.updatedAt,
    });
  },

  unlockCase2WithStars: () => {
    const state = get();
    if (state.case2Unlocked) {
      gameAudio.playSfx('click');
      const updated: PersistedGameState = {
        ...toPersistedSnapshot(state),
        activeCaseNumber: 2,
        activeBoardTab: 'tkp',
      };
      saveAutosave(updated);
      set({
        activeCaseNumber: 2,
        activeBoardTab: 'tkp',
        updatedAt: updated.updatedAt,
      });
      return { ok: true };
    }

    if (state.stars < CASE_2_UNLOCK_STARS) {
      gameAudio.playSfx('wrong');
      set({
        errorBanner: `Bintang tidak cukup untuk membuka Kasus 2 (butuh ${CASE_2_UNLOCK_STARS}★).`,
      });
      return { ok: false, reason: 'insufficient_stars' };
    }

    gameAudio.playSfx('star');
    const nextStars = state.stars - CASE_2_UNLOCK_STARS;
    const updated: PersistedGameState = {
      ...toPersistedSnapshot(state),
      stars: nextStars,
      case2Unlocked: true,
      activeCaseNumber: 2,
      activeBoardTab: 'tkp',
    };
    saveAutosave(updated);
    set({
      stars: nextStars,
      case2Unlocked: true,
      activeCaseNumber: 2,
      activeBoardTab: 'tkp',
      errorBanner: null,
      updatedAt: updated.updatedAt,
    });
    return { ok: true };
  },

  switchBoardCase: (caseNumber: 1 | 2) => {
    const state = get();
    if (caseNumber === 2 && !state.case2Unlocked) return;
    gameAudio.playSfx('click');
    const updated: PersistedGameState = {
      ...toPersistedSnapshot(state),
      activeCaseNumber: caseNumber,
      activeBoardTab: 'tkp',
    };
    saveAutosave(updated);
    set({
      activeCaseNumber: caseNumber,
      activeBoardTab: 'tkp',
      updatedAt: updated.updatedAt,
    });
  },

  clearError: () => set({ errorBanner: null }),

  devFillEnergy: () => {
    if (!import.meta.env.DEV) return;
    gameAudio.playSfx('star');
    const state = get();
    const now = Date.now();
    const updated: PersistedGameState = {
      ...toPersistedSnapshot(state),
      energy: GAME_CONFIG.economy.maxEnergy,
      lastRegenAt: now,
    };
    saveAutosave(updated);
    set({
      energy: updated.energy,
      lastRegenAt: now,
      errorBanner: null,
      updatedAt: updated.updatedAt,
    });
  },

  devAddStars: (amount: number) => {
    if (!import.meta.env.DEV) return;
    gameAudio.playSfx('star');
    const state = get();
    const updated: PersistedGameState = {
      ...toPersistedSnapshot(state),
      stars: Math.max(0, state.stars + amount),
    };
    saveAutosave(updated);
    set({ stars: updated.stars, errorBanner: null, updatedAt: updated.updatedAt });
  },

  devAddCoins: (amount: number) => {
    if (!import.meta.env.DEV) return;
    gameAudio.playSfx('star');
    const state = get();
    const updated: PersistedGameState = {
      ...toPersistedSnapshot(state),
      coins: Math.max(0, state.coins + amount),
    };
    saveAutosave(updated);
    set({ coins: updated.coins, errorBanner: null, updatedAt: updated.updatedAt });
  },

  devAddXp: (amount: number) => {
    if (!import.meta.env.DEV) return;
    gameAudio.playSfx('star');
    const state = get();
    const xpProgress = applyXpGain(state.level, state.xp, amount);
    const updated: PersistedGameState = {
      ...toPersistedSnapshot(state),
      xp: xpProgress.xp,
      level: xpProgress.level,
    };
    saveAutosave(updated);
    set({
      xp: xpProgress.xp,
      level: xpProgress.level,
      errorBanner: null,
      updatedAt: updated.updatedAt,
    });
  },

  devSkipAnalysis: () => {
    if (!import.meta.env.DEV) return;
    const state = get();
    const now = Date.now();
    const resolved = resolveCompletedAnalyses(
      state.evidenceStates,
      state.unlockedClueIds,
      now,
      CASE_DATA,
      true
    );
    if (resolved.newlyUnlockedClueIds.length > 0) {
      gameAudio.playSfx('clueUnlock');
    }
    const updated: PersistedGameState = {
      ...toPersistedSnapshot(state),
      evidenceStates: resolved.nextStates,
      unlockedClueIds: resolved.nextUnlockedClueIds,
    };
    saveAutosave(updated);
    set({
      evidenceStates: resolved.nextStates,
      unlockedClueIds: resolved.nextUnlockedClueIds,
      updatedAt: updated.updatedAt,
    });
  },

  devUnlockTkp2: () => {
    if (!import.meta.env.DEV) return;
    gameAudio.playSfx('clueUnlock');
    const state = get();
    const updated: PersistedGameState = {
      ...toPersistedSnapshot(state),
      tkp2Unlocked: true,
    };
    saveAutosave(updated);
    set({ tkp2Unlocked: true, updatedAt: updated.updatedAt });
  },

  devUnlockTkp3: () => {
    if (!import.meta.env.DEV) return;
    gameAudio.playSfx('clueUnlock');
    const state = get();
    const updated: PersistedGameState = {
      ...toPersistedSnapshot(state),
      tkp2Unlocked: true,
      tkp3Unlocked: true,
    };
    saveAutosave(updated);
    set({ tkp2Unlocked: true, tkp3Unlocked: true, updatedAt: updated.updatedAt });
  },

  devUnlockEconomy: () => {
    if (!import.meta.env.DEV) return;
    gameAudio.playSfx('star');
    const state = get();
    const updated: PersistedGameState = {
      ...toPersistedSnapshot(state),
      economyUnlocked: true,
      player: {
        ...state.player,
        rank: PROMOTED_RANK_AFTER_CASE_1,
      },
      coins: Math.max(state.coins, 500),
    };
    saveAutosave(updated);
    set({
      economyUnlocked: true,
      player: updated.player,
      coins: updated.coins,
      updatedAt: updated.updatedAt,
    });
  },

  devRestartGame: () => {
    if (!import.meta.env.DEV) return;
    gameAudio.playSfx('click');
    clearAutosave();
    const fresh = createInitialGameState(CASE_DATA, GAME_CONFIG);
    set({
      ...fresh,
      hasSavedProgress: false,
      errorBanner: null,
    });
  },

  devCreateCheckpoint: (label?: string) => {
    if (!import.meta.env.DEV) return;
    const state = get();
    const stamp = new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    const cpLabel = label?.trim() || `${state.stage} (${stamp})`;
    const list = saveDevCheckpoint(cpLabel, toPersistedSnapshot(state));
    set({ devCheckpoints: list });
  },

  devLoadCheckpoint: (checkpointId: string) => {
    if (!import.meta.env.DEV) return;
    const cp = get().devCheckpoints.find((c) => c.id === checkpointId);
    if (!cp) return;
    gameAudio.playSfx('click');
    const restored = normalizeSavedState(structuredClone(cp.snapshot), Date.now());
    saveAutosave(restored);
    set({
      ...restored,
      hasSavedProgress: restored.stage !== 'OPENING',
      errorBanner: null,
    });
  },

  devRemoveCheckpoint: (checkpointId: string) => {
    if (!import.meta.env.DEV) return;
    const list = deleteDevCheckpoint(checkpointId);
    set({ devCheckpoints: list });
  },
}));
