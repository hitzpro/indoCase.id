import type {
  CaseData,
  DevCheckpoint,
  GameConfig,
  PersistedGameState,
} from '../types/game';
import { createInitialEvidenceStates } from './evidence';

const AUTOSAVE_KEY = 'indocase_autosave_v2';
const CHECKPOINTS_KEY = 'indocase_dev_checkpoints_v2';

export function createInitialGameState(
  caseData: CaseData,
  config: GameConfig,
  now = Date.now()
): PersistedGameState {
  return {
    schemaVersion: config.saveSchemaVersion,
    stage: 'OPENING',
    activeBoardTab: 'tkp',
    activeSceneId: 'tkp-1',
    introIndex: 0,
    player: {
      name: '',
      rank: config.initialRank,
    },
    xp: 0,
    level: 1,
    coins: 0,
    energyPurchaseCountsByCase: {},
    itemInventory: {
      vision: 0,
      score_x6: 0,
      double_coins: 0,
    },
    selectedGameplayItemId: null,
    activeTkpItemId: null,
    economyUnlocked: false,
    energy: config.economy.startEnergy,
    lastRegenAt: now,
    stars: 0,
    totalScore: 0,
    bestScoreByScene: {},
    cumulativeScoreByScene: {},
    bestStarsByScene: {},
    tkpPlayCount: 0,
    tkp2Unlocked: false,
    tkp3Unlocked: false,
    selectedTier: 1,
    selectedPartnerId: 'ferdy',
    evidenceStates: createInitialEvidenceStates(caseData),
    unlockedClueIds: [],
    viewedEvidenceResultIds: [],
    talkedSuspectIds: [],
    talkedPhase2SuspectIds: [],
    capturedSuspectId: null,
    brandoFollowupCompleted: false,
    smokerClueUnlocked: false,
    brandoPhase2Completed: false,
    captureSessionReady: false,
    arrestPromptShown: false,
    confessionCompleted: false,
    promotionDialogShown: false,
    partnerCooldownUntil: {},
    suspectsUnlocked: false,
    chapterOneCompleted: false,
    case2Unlocked: false,
    activeCaseNumber: 1,
    showPostTkpDialog: false,
    postTkpDialogShown: false,
    showPostTkp2Dialog: false,
    postTkp2DialogShown: false,
    showPostTkp3Dialog: false,
    postTkp3DialogShown: false,
    announcedCheckpoints: [],
    lastTkpResult: null,
    updatedAt: now,
  };
}

export function loadAutosave(expectedVersion: number): PersistedGameState | null {
  try {
    const raw = window.localStorage.getItem(AUTOSAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedGameState;
    if (!parsed || parsed.schemaVersion !== expectedVersion) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveAutosave(state: PersistedGameState): void {
  try {
    window.localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function clearAutosave(): void {
  try {
    window.localStorage.removeItem(AUTOSAVE_KEY);
  } catch {
    // Ignore
  }
}

export function listDevCheckpoints(): DevCheckpoint[] {
  try {
    const raw = window.localStorage.getItem(CHECKPOINTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as DevCheckpoint[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveDevCheckpoint(
  label: string,
  snapshot: PersistedGameState
): DevCheckpoint[] {
  const existing = listDevCheckpoints();
  const nextItem: DevCheckpoint = {
    id: `cp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    label,
    createdAt: Date.now(),
    snapshot: structuredClone(snapshot),
  };
  const updated = [nextItem, ...existing].slice(0, 12);
  try {
    window.localStorage.setItem(CHECKPOINTS_KEY, JSON.stringify(updated));
  } catch {
    // Ignore
  }
  return updated;
}

export function deleteDevCheckpoint(id: string): DevCheckpoint[] {
  const updated = listDevCheckpoints().filter((cp) => cp.id !== id);
  try {
    window.localStorage.setItem(CHECKPOINTS_KEY, JSON.stringify(updated));
  } catch {
    // Ignore
  }
  return updated;
}
