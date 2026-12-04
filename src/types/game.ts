export type GameStage =
  | 'OPENING'
  | 'INTRO_DIALOG'
  | 'PROFILE'
  | 'BOARD'
  | 'TKP_COUNTDOWN'
  | 'TKP_PLAY';

export type BoardTab = 'tkp' | 'suspects' | 'evidence' | 'lab';

export type CharacterId = 'ferdy' | 'tear' | 'gheeia' | 'lissio' | 'tegy';

export type SuspectId = 'suspect_sutardi' | 'suspect_kang_owi' | 'suspect_brando';

export type ExpressionType = 'neutral' | 'serious' | 'focused' | 'alert';

export interface GameConfig {
  economy: {
    maxEnergy: number;
    startEnergy: number;
    energyCost: number;
    regenSeconds: number;
    multiplier: {
      min: number;
      max: number;
      comboWindowMs: number;
      stepPerFind: number;
    };
    baseItemPoints: number;
    speedBonusMax: number;
    speedBonusTargetSeconds: number;
    starThresholds: number[];
  };
  tiers: Array<{
    star: number;
    items: number;
    label: string;
  }>;
  analysisMs: number;
  initialRank: string;
  saveSchemaVersion: number;
}

export interface CharacterData {
  id: CharacterId;
  name: string;
  role: string;
  department: string;
  portrait: string;
  accentColor: string;
  bio: string;
  assistName: string;
  assistDesc: string;
  partnerPerkLabel: string;
}

export interface DialogFrame {
  id: string;
  speakerId: CharacterId | SuspectId | 'narrator';
  speakerName?: string;
  speakerRole?: string;
  expression?: ExpressionType;
  text: string;
}

export interface SceneItem {
  id: string;
  label: string;
  spriteKey: string;
  storyKey?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
  polygon: [number, number][];
}

export interface SceneData {
  id: string;
  name: string;
  location: string;
  width: number;
  height: number;
  items: SceneItem[];
}

export interface EvidenceItem {
  id: string;
  storyKey: string;
  name: string;
  description: string;
  labSpecialistId: CharacterId;
  labRouteName: string;
  starCost: number;
  clueId: string;
  iconKey: string;
  sceneId?: string;
}

export interface ClueItem {
  id: string;
  title: string;
  summary: string;
  detail: string;
  discoveredBy: CharacterId;
}

export type GameplayItemId = 'vision' | 'score_x6' | 'double_coins';

export interface GameplayItemDef {
  id: GameplayItemId;
  name: string;
  price: number;
  benefit: string;
  shortDesc: string;
}

export interface EnergyPackDef {
  id: 'air-kemasan' | 'ayam-geprek' | 'nasi-padang';
  name: string;
  amount: number;
  basePrice: number;
}

export interface IconTraitBadge {
  id: string;
  iconKey:
    | 'relation'
    | 'weapon'
    | 'height'
    | 'disguise'
    | 'business'
    | 'bribe'
    | 'law'
    | 'smoker'
    | 'blood_a';
  label: string;
  detail: string;
}

export interface PerpetratorTraitItem extends IconTraitBadge {
  unlockedByEvidenceId: string;
  unlockedByFlag?: 'smokerClueUnlocked';
}

export interface EvidenceResultModal {
  id: string;
  photoType:
    | 'victim_bambang'
    | 'suspect_sutardi'
    | 'suspect_kang_owi'
    | 'suspect_brando'
    | 'evidence_cctv'
    | 'evidence_koper'
    | 'evidence_robekkan'
    | 'evidence_tongkat';
  title: string;
  subtitle: string;
  icons: IconTraitBadge[];
  ctaLabel: string;
}

export interface EvidenceResultSequence {
  dialogs: DialogFrame[];
  modals: EvidenceResultModal[];
}

export interface SuspectItem {
  id: SuspectId;
  name: string;
  age: number;
  relation: string;
  heightLabel: string;
  heightCm: number;
  pngTopOffsetRatio: number;
  weightLabel: string;
  bloodType: string;
  eyeColor: string;
  portraitKey: SuspectId;
  taskPolaroidLabel: string;
  unlockedByEvidenceId: string;
  alibi: string;
  motiveHint: string;
  avatarColor: string;
  initials: string;
  traits: IconTraitBadge[];
  matchingTraitIds: string[];
  isCulprit?: boolean;
  interrogationDialogs: DialogFrame[];
  phase2InterrogationDialogs?: DialogFrame[];
}

export interface CaseData {
  id: string;
  chapter: number;
  title: string;
  subtitle: string;
  victim: {
    name: string;
    title: string;
    location: string;
    timeOfDeath: string;
  };
  characters: CharacterData[];
  introDialogs: DialogFrame[];
  postTkpDialogs: DialogFrame[];
  postTkp2Dialogs: DialogFrame[];
  postTkp3Dialogs: DialogFrame[];
  brandoFollowupDialogs: DialogFrame[];
  tearSmokerDialogs: DialogFrame[];
  brandoPhase2FollowupDialogs: DialogFrame[];
  arrestReadyDialogs: DialogFrame[];
  confessionDialogs: DialogFrame[];
  promotionDialogs: DialogFrame[];
  scene: SceneData;
  scene2: SceneData;
  scene3: SceneData;
  scenes: Record<string, SceneData>;
  evidence: EvidenceItem[];
  clues: ClueItem[];
  perpetratorTraits: PerpetratorTraitItem[];
  evidenceResults: Record<string, EvidenceResultSequence>;
  suspects: SuspectItem[];
}

export interface EvidenceAnalysisState {
  status: 'uncollected' | 'collected' | 'analyzing' | 'analyzed';
  startedAt: number | null;
  completesAt: number | null;
}

export interface TkpSessionSummary {
  sceneId: string;
  tierStar: number;
  itemScore: number;
  speedBonus: number;
  partnerAssistBonus: number;
  itemBonus: number;
  score: number;
  cumulativeScore: number;
  totalSceneStars: number;
  newlyEarnedStars: number;
  starsEarned: number;
  isNewBestScore: boolean;
  foundCount: number;
  totalCount: number;
  wrongClicks: number;
  maxMultiplier: number;
  elapsedSeconds: number;
  newlyCollectedEvidenceIds: string[];
  partnerBonusNote?: string;
  xpEarned: number;
  coinsEarned: number;
  leveledUpFrom?: number;
  leveledUpTo?: number;
  usedGameplayItemId?: GameplayItemId | null;
}

export interface PersistedGameState {
  schemaVersion: number;
  stage: GameStage;
  activeBoardTab: BoardTab;
  activeSceneId: 'tkp-1' | 'tkp-2' | 'tkp-3';
  introIndex: number;
  player: {
    name: string;
    rank: string;
  };
  xp: number;
  level: number;
  coins: number;
  energyPurchaseCountsByCase: Record<string, number>;
  itemInventory: Record<GameplayItemId, number>;
  selectedGameplayItemId: GameplayItemId | null;
  activeTkpItemId: GameplayItemId | null;
  economyUnlocked: boolean;
  energy: number;
  lastRegenAt: number;
  stars: number;
  totalScore: number;
  bestScoreByScene: Record<string, number>;
  cumulativeScoreByScene: Record<string, number>;
  bestStarsByScene: Record<string, number>;
  tkpPlayCount: number;
  tkp2Unlocked: boolean;
  tkp3Unlocked: boolean;
  selectedTier: number;
  selectedPartnerId: CharacterId;
  evidenceStates: Record<string, EvidenceAnalysisState>;
  unlockedClueIds: string[];
  viewedEvidenceResultIds: string[];
  talkedSuspectIds: SuspectId[];
  talkedPhase2SuspectIds: SuspectId[];
  capturedSuspectId: SuspectId | null;
  brandoFollowupCompleted: boolean;
  smokerClueUnlocked: boolean;
  brandoPhase2Completed: boolean;
  captureSessionReady: boolean;
  arrestPromptShown: boolean;
  confessionCompleted: boolean;
  promotionDialogShown: boolean;
  partnerCooldownUntil: Partial<Record<CharacterId, number>>;
  suspectsUnlocked: boolean;
  chapterOneCompleted: boolean;
  case2Unlocked: boolean;
  activeCaseNumber: 1 | 2;
  showPostTkpDialog: boolean;
  postTkpDialogShown: boolean;
  showPostTkp2Dialog: boolean;
  postTkp2DialogShown: boolean;
  showPostTkp3Dialog: boolean;
  postTkp3DialogShown: boolean;
  announcedCheckpoints: string[];
  lastTkpResult: TkpSessionSummary | null;
  updatedAt: number;
}

export interface DevCheckpoint {
  id: string;
  label: string;
  createdAt: number;
  snapshot: PersistedGameState;
}
