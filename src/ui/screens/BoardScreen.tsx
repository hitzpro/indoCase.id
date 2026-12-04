import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin,
  Users,
  Briefcase,
  Microscope,
  Star,
  Zap,
  Play,
  Volume2,
  VolumeX,
  Wrench,
  Lock,
  Clock,
  ArrowLeft,
  ArrowRight,
  Settings,
  Home,
  ShoppingBag,
  User,
  X,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Coffee,
  Utensils,
  Droplets,
  Droplet,
  FileSearch,
  Hammer,
  Ruler,
  EyeOff,
  Banknote,
  Scale,
  Heart,
  Cigarette,
  Coins,
  Eye,
  Award,
  ShieldAlert,
  Check,
} from 'lucide-react';
import { CASE_DATA, GAME_CONFIG, useGameStore } from '../../game/store';
import {
  canEnterTkp,
  getTkpEnergyCost,
  secondsUntilNextEnergy,
} from '../../game/energy';
import {
  CASE_2_UNLOCK_STARS,
  ENERGY_SHOP_PACKS,
  GAMEPLAY_SHOP_ITEMS,
  getEscalatedEnergyPackPrice,
  requiredXpForNextLevel,
} from '../../game/economy';
import {
  calculateStarFillPercentages,
  calculateStarsFromScore,
  getNextStarThreshold,
} from '../../game/stars';
import { isChapterOneComplete } from '../../game/progress';
import type {
  BoardTab,
  CharacterId,
  GameplayItemId,
  IconTraitBadge,
  SuspectId,
} from '../../types/game';
import {
  BOARD_OFFICE_BG,
  CHARACTER_PORTRAITS,
  SCENE_BG_TKP_A,
  SCENE_BG_TKP_B,
  SCENE_BG_TKP_C,
  SUSPECT_PORTRAITS,
  VICTIM_BAMBANG_PORTRAIT,
} from '../assets';
import { SceneItemSprite } from '../components/SceneItemSprites';
import { PartialStar, RedPushPin } from '../components/PartialStar';
import {
  DialogCornerPolaroids,
  HighlightedDialogText,
  parseDialogVisuals,
} from '../components/DialogTextRenderer';
import { SuspectsPanel } from '../components/board/SuspectsPanel';
import { PWAInstallButton } from '../components/PWAInstallPrompt';

interface BoardScreenProps {
  onOpenDevDrawer?: () => void;
}

const LOCKED_SHOP_ITEMS = [
  {
    id: 'magnifier',
    name: 'Kaca Pembesar',
    benefit: 'Menyorot 2 benda sekaligus',
  },
  {
    id: 'uv-light',
    name: 'Senter Forensik',
    benefit: 'Bekukan combo 10 detik',
  },
  {
    id: 'hourglass',
    name: 'Jam Taktis',
    benefit: 'Tahan timer maju 12 detik',
  },
];

const ENERGY_PACK_VISUALS: Record<
  'air-kemasan' | 'ayam-geprek' | 'nasi-padang',
  { icon: typeof Droplets; accent: string }
> = {
  'air-kemasan': {
    icon: Droplets,
    accent: 'text-sky-400 border-sky-500/40 bg-sky-500/10',
  },
  'ayam-geprek': {
    icon: Utensils,
    accent: 'text-amber-400 border-amber-500/40 bg-amber-500/10',
  },
  'nasi-padang': {
    icon: Coffee,
    accent: 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10',
  },
};

function renderShopItemIcon(itemId: GameplayItemId, className = 'w-6 h-6') {
  switch (itemId) {
    case 'vision':
      return <Eye className={className} />;
    case 'score_x6':
      return <Zap className={className} />;
    case 'double_coins':
      return <Coins className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}

const LAB_PORTRAIT_MASK: React.CSSProperties = {
  maskImage:
    'radial-gradient(ellipse 80% 88% at 50% 44%, black 60%, transparent 99%), linear-gradient(to bottom, black 72%, transparent 100%)',
  WebkitMaskImage:
    'radial-gradient(ellipse 80% 88% at 50% 44%, black 60%, transparent 99%), linear-gradient(to bottom, black 72%, transparent 100%)',
  maskComposite: 'intersect',
  WebkitMaskComposite: 'source-in',
};

function formatDurationClock(msRemaining: number): string {
  const totalSecs = Math.max(0, Math.ceil(msRemaining / 1000));
  const m = Math.floor(totalSecs / 60);
  const s = totalSecs % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

function renderTraitIcon(iconKey: IconTraitBadge['iconKey'], className = 'w-4 h-4') {
  switch (iconKey) {
    case 'relation':
      return <Heart className={`${className} fill-current`} />;
    case 'weapon':
      return <Hammer className={className} />;
    case 'height':
      return <Ruler className={className} />;
    case 'disguise':
      return <EyeOff className={className} />;
    case 'business':
      return <Briefcase className={className} />;
    case 'bribe':
      return <Banknote className={className} />;
    case 'law':
      return <Scale className={className} />;
    case 'smoker':
      return <Cigarette className={className} />;
    case 'blood_a':
      return <Droplet className={`${className} fill-current`} />;
    default:
      return <Sparkles className={className} />;
  }
}

export const BoardScreen: React.FC<BoardScreenProps> = ({ onOpenDevDrawer }) => {
  const activeBoardTab = useGameStore((s) => s.activeBoardTab);
  const setBoardTab = useGameStore((s) => s.setBoardTab);
  const openEvidenceInLab = useGameStore((s) => s.openEvidenceInLab);
  const focusedLabEvidenceId = useGameStore((s) => s.focusedLabEvidenceId);
  const setFocusedLabEvidenceId = useGameStore((s) => s.setFocusedLabEvidenceId);
  const returnToOpeningMenu = useGameStore((s) => s.returnToOpeningMenu);
  const player = useGameStore((s) => s.player);
  const xp = useGameStore((s) => s.xp);
  const level = useGameStore((s) => s.level);
  const coins = useGameStore((s) => s.coins);
  const economyUnlocked = useGameStore((s) => s.economyUnlocked);
  const energyPurchaseCountsByCase = useGameStore(
    (s) => s.energyPurchaseCountsByCase
  );
  const itemInventory = useGameStore((s) => s.itemInventory);
  const selectedGameplayItemId = useGameStore((s) => s.selectedGameplayItemId);
  const buyEnergyPackWithCoins = useGameStore((s) => s.buyEnergyPackWithCoins);
  const buyGameplayItem = useGameStore((s) => s.buyGameplayItem);
  const setSelectedGameplayItem = useGameStore((s) => s.setSelectedGameplayItem);

  const energy = useGameStore((s) => s.energy);
  const lastRegenAt = useGameStore((s) => s.lastRegenAt);
  const stars = useGameStore((s) => s.stars);
  const bestScoreByScene = useGameStore((s) => s.bestScoreByScene);
  const cumulativeScoreByScene = useGameStore((s) => s.cumulativeScoreByScene);
  const selectedPartnerId = useGameStore((s) => s.selectedPartnerId);
  const setSelectedPartner = useGameStore((s) => s.setSelectedPartner);
  const tkp2Unlocked = useGameStore((s) => s.tkp2Unlocked);
  const evidenceStates = useGameStore((s) => s.evidenceStates);
  const unlockedClueIds = useGameStore((s) => s.unlockedClueIds);
  const viewedEvidenceResultIds = useGameStore((s) => s.viewedEvidenceResultIds);
  const markEvidenceResultViewed = useGameStore((s) => s.markEvidenceResultViewed);
  const talkedSuspectIds = useGameStore((s) => s.talkedSuspectIds);
  const talkedPhase2SuspectIds = useGameStore((s) => s.talkedPhase2SuspectIds);
  const capturedSuspectId = useGameStore((s) => s.capturedSuspectId);
  const brandoFollowupCompleted = useGameStore((s) => s.brandoFollowupCompleted);
  const smokerClueUnlocked = useGameStore((s) => s.smokerClueUnlocked);
  const brandoPhase2Completed = useGameStore((s) => s.brandoPhase2Completed);
  const tkp3Unlocked = useGameStore((s) => s.tkp3Unlocked);
  const captureSessionReady = useGameStore((s) => s.captureSessionReady);
  const arrestPromptShown = useGameStore((s) => s.arrestPromptShown);
  const promotionDialogShown = useGameStore((s) => s.promotionDialogShown);
  const chapterOneCompleted = useGameStore((s) => s.chapterOneCompleted);
  const case2Unlocked = useGameStore((s) => s.case2Unlocked);
  const activeCaseNumber = useGameStore((s) => s.activeCaseNumber);
  const unlockCase2WithStars = useGameStore((s) => s.unlockCase2WithStars);
  const switchBoardCase = useGameStore((s) => s.switchBoardCase);
  const partnerCooldownUntil = useGameStore((s) => s.partnerCooldownUntil);
  const interrogateSuspect = useGameStore((s) => s.interrogateSuspect);
  const interrogateSuspectPhase2 = useGameStore((s) => s.interrogateSuspectPhase2);
  const captureSuspect = useGameStore((s) => s.captureSuspect);
  const unlockTkp2LahanSawit = useGameStore((s) => s.unlockTkp2LahanSawit);
  const completeBrandoFollowup = useGameStore((s) => s.completeBrandoFollowup);
  const unlockSmokerClue = useGameStore((s) => s.unlockSmokerClue);
  const completeBrandoPhase2Followup = useGameStore((s) => s.completeBrandoPhase2Followup);
  const markArrestPromptShown = useGameStore((s) => s.markArrestPromptShown);
  const completeConfession = useGameStore((s) => s.completeConfession);
  const completePromotionIntro = useGameStore((s) => s.completePromotionIntro);
  const errorBanner = useGameStore((s) => s.errorBanner);
  const clearError = useGameStore((s) => s.clearError);
  const audioMuted = useGameStore((s) => s.audioMuted);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const tickTimers = useGameStore((s) => s.tickTimers);
  const launchTkpWithCountdown = useGameStore((s) => s.launchTkpWithCountdown);
  const beginEvidenceAnalysis = useGameStore((s) => s.beginEvidenceAnalysis);
  const unlockSuspectsAndView = useGameStore((s) => s.unlockSuspectsAndView);
  const showPostTkpDialog = useGameStore((s) => s.showPostTkpDialog);
  const dismissPostTkpDialog = useGameStore((s) => s.dismissPostTkpDialog);
  const showPostTkp2Dialog = useGameStore((s) => s.showPostTkp2Dialog);
  const dismissPostTkp2Dialog = useGameStore((s) => s.dismissPostTkp2Dialog);
  const showPostTkp3Dialog = useGameStore((s) => s.showPostTkp3Dialog);
  const dismissPostTkp3Dialog = useGameStore((s) => s.dismissPostTkp3Dialog);
  const activeCheckpointOverlay = useGameStore((s) => s.activeCheckpointOverlay);
  const triggerCheckpointOverlay = useGameStore((s) => s.triggerCheckpointOverlay);
  const dismissCheckpointOverlay = useGameStore((s) => s.dismissCheckpointOverlay);

  const [zoomedTkpId, setZoomedTkpId] = useState<'tkp-1' | 'tkp-2' | 'tkp-3' | null>(null);
  const [hoveredPolaroidId, setHoveredPolaroidId] = useState<string | null>(null);
  const [lockedItemIndex, setLockedItemIndex] = useState(0);
  const [shopItemIndex, setShopItemIndex] = useState(0);
  const [selectedEvidenceId, setSelectedEvidenceId] = useState<string | null>(null);
  const [detailModalEvidenceId, setDetailModalEvidenceId] = useState<string | null>(null);
  const [selectedSuspectId, setSelectedSuspectId] = useState<SuspectId | null>(null);
  const [showVictimModal, setShowVictimModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showCase2UnlockModal, setShowCase2UnlockModal] = useState(false);
  const [showCase2ComingSoonModal, setShowCase2ComingSoonModal] = useState(false);
  const [activeInterrogation, setActiveInterrogation] = useState<{
    suspectId: SuspectId;
    phase: 1 | 2;
    dialogIdx: number;
  } | null>(null);
  const [interrogateTypedCount, setInterrogateTypedCount] = useState(0);
  const [brandoPostSequence, setBrandoPostSequence] = useState<{
    step: 'new_tkp_modal' | 'waiting_checkpoint' | 'ferdy_dialog' | 'relation_modal';
    dialogIdx: number;
  } | null>(null);
  const [brandoFollowupTypedCount, setBrandoFollowupTypedCount] = useState(0);
  const [tearSmokerSequence, setTearSmokerSequence] = useState<{
    step: 'dialog' | 'modal';
    dialogIdx: number;
  } | null>(null);
  const [tearSmokerTypedCount, setTearSmokerTypedCount] = useState(0);
  const [brandoPhase2Sequence, setBrandoPhase2Sequence] = useState<{
    step: 'dialog' | 'smoker_modal' | 'tkp3_modal';
    dialogIdx: number;
  } | null>(null);
  const [brandoPhase2TypedCount, setBrandoPhase2TypedCount] = useState(0);
  const [arrestSequence, setArrestSequence] = useState<{
    step: 'dialog' | 'modal';
    dialogIdx: number;
  } | null>(null);
  const [arrestTypedCount, setArrestTypedCount] = useState(0);
  const [showCaptureBannerOverlay, setShowCaptureBannerOverlay] = useState(false);
  const [confessionSequence, setConfessionSequence] = useState<{
    step: 'dialog';
    dialogIdx: number;
  } | null>(null);
  const [confessionTypedCount, setConfessionTypedCount] = useState(0);
  const [promotionSequence, setPromotionSequence] = useState<{
    step: 'dialog' | 'summary_modal';
    dialogIdx: number;
  } | null>(null);
  const [promotionTypedCount, setPromotionTypedCount] = useState(0);
  const [captureFeedback, setCaptureFeedback] = useState<{
    suspectId: SuspectId;
    isCorrect: boolean;
  } | null>(null);
  const [showGearModal, setShowGearModal] = useState(false);
  const [showBuyEnergyModal, setShowBuyEnergyModal] = useState(false);
  const [postDialogIndex, setPostDialogIndex] = useState(0);
  const [postTypedCount, setPostTypedCount] = useState(0);
  const [post2DialogIndex, setPost2DialogIndex] = useState(0);
  const [post2TypedCount, setPost2TypedCount] = useState(0);
  const [post3DialogIndex, setPost3DialogIndex] = useState(0);
  const [post3TypedCount, setPost3TypedCount] = useState(0);
  const [activeResultFlow, setActiveResultFlow] = useState<{
    evidenceId: string;
    step: 'dialog' | 'modal';
    dialogIdx: number;
    modalIdx: number;
  } | null>(null);
  const [resultTypedCount, setResultTypedCount] = useState(0);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const update = () => {
      const ts = Date.now();
      setNow(ts);
      tickTimers(ts);
    };
    update();
    const timer = window.setInterval(update, 250);
    return () => window.clearInterval(timer);
  }, [tickTimers]);

  useEffect(() => {
    if (showPostTkpDialog) {
      setPostDialogIndex(0);
      setPostTypedCount(0);
    }
  }, [showPostTkpDialog]);

  useEffect(() => {
    if (showPostTkp2Dialog) {
      setPost2DialogIndex(0);
      setPost2TypedCount(0);
    }
  }, [showPostTkp2Dialog]);

  const activePostDialogFrame = showPostTkpDialog
    ? CASE_DATA.postTkpDialogs[
        Math.min(postDialogIndex, CASE_DATA.postTkpDialogs.length - 1)
      ]
    : null;

  useEffect(() => {
    if (!activePostDialogFrame) return;
    setPostTypedCount(0);
    const fullLen = activePostDialogFrame.text.length;
    const interval = window.setInterval(() => {
      setPostTypedCount((prev) => {
        if (prev >= fullLen) {
          window.clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 20);
    return () => window.clearInterval(interval);
  }, [activePostDialogFrame]);

  const handleAdvancePostTkpDialog = () => {
    if (!activePostDialogFrame) return;
    if (postTypedCount < activePostDialogFrame.text.length) {
      setPostTypedCount(activePostDialogFrame.text.length);
      return;
    }
    if (postDialogIndex + 1 < CASE_DATA.postTkpDialogs.length) {
      setPostDialogIndex((prev) => prev + 1);
    } else {
      dismissPostTkpDialog();
    }
  };

  const activePost2DialogFrame = showPostTkp2Dialog
    ? CASE_DATA.postTkp2Dialogs[
        Math.min(post2DialogIndex, CASE_DATA.postTkp2Dialogs.length - 1)
      ]
    : null;

  useEffect(() => {
    if (!activePost2DialogFrame) return;
    setPost2TypedCount(0);
    const fullLen = activePost2DialogFrame.text.length;
    const interval = window.setInterval(() => {
      setPost2TypedCount((prev) => {
        if (prev >= fullLen) {
          window.clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 20);
    return () => window.clearInterval(interval);
  }, [activePost2DialogFrame]);

  const handleAdvancePostTkp2Dialog = () => {
    if (!activePost2DialogFrame) return;
    if (post2TypedCount < activePost2DialogFrame.text.length) {
      setPost2TypedCount(activePost2DialogFrame.text.length);
      return;
    }
    if (post2DialogIndex + 1 < CASE_DATA.postTkp2Dialogs.length) {
      setPost2DialogIndex((prev) => prev + 1);
    } else {
      dismissPostTkp2Dialog();
    }
  };

  useEffect(() => {
    if (showPostTkp3Dialog) {
      setPost3DialogIndex(0);
      setPost3TypedCount(0);
    }
  }, [showPostTkp3Dialog]);

  const activePost3DialogFrame = showPostTkp3Dialog
    ? CASE_DATA.postTkp3Dialogs[
        Math.min(post3DialogIndex, CASE_DATA.postTkp3Dialogs.length - 1)
      ]
    : null;

  useEffect(() => {
    if (!activePost3DialogFrame) return;
    setPost3TypedCount(0);
    const fullLen = activePost3DialogFrame.text.length;
    const interval = window.setInterval(() => {
      setPost3TypedCount((prev) => {
        if (prev >= fullLen) {
          window.clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 20);
    return () => window.clearInterval(interval);
  }, [activePost3DialogFrame]);

  const handleAdvancePostTkp3Dialog = () => {
    if (!activePost3DialogFrame) return;
    if (post3TypedCount < activePost3DialogFrame.text.length) {
      setPost3TypedCount(activePost3DialogFrame.text.length);
      return;
    }
    if (post3DialogIndex + 1 < CASE_DATA.postTkp3Dialogs.length) {
      setPost3DialogIndex((prev) => prev + 1);
    } else {
      dismissPostTkp3Dialog();
    }
  };

  const activeArrestFrame =
    arrestSequence?.step === 'dialog'
      ? CASE_DATA.arrestReadyDialogs[arrestSequence.dialogIdx] ?? null
      : null;

  useEffect(() => {
    if (!activeArrestFrame) return;
    setArrestTypedCount(0);
    const fullLen = activeArrestFrame.text.length;
    const interval = window.setInterval(() => {
      setArrestTypedCount((prev) => {
        if (prev >= fullLen) {
          window.clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 20);
    return () => window.clearInterval(interval);
  }, [activeArrestFrame]);

  const handleAdvanceArrestDialog = () => {
    if (arrestSequence?.step !== 'dialog' || !activeArrestFrame) return;
    if (arrestTypedCount < activeArrestFrame.text.length) {
      setArrestTypedCount(activeArrestFrame.text.length);
      return;
    }
    const nextIdx = arrestSequence.dialogIdx + 1;
    if (nextIdx < CASE_DATA.arrestReadyDialogs.length) {
      setArrestSequence({ step: 'dialog', dialogIdx: nextIdx });
    } else {
      setArrestSequence({ step: 'modal', dialogIdx: 0 });
    }
  };

  useEffect(() => {
    if (!showCaptureBannerOverlay) return;
    const timer = window.setTimeout(() => {
      setShowCaptureBannerOverlay(false);
    }, 2200);
    return () => window.clearTimeout(timer);
  }, [showCaptureBannerOverlay]);

  const activeConfessionFrame =
    confessionSequence?.step === 'dialog'
      ? CASE_DATA.confessionDialogs[confessionSequence.dialogIdx] ?? null
      : null;

  useEffect(() => {
    if (!activeConfessionFrame) return;
    setConfessionTypedCount(0);
    const fullLen = activeConfessionFrame.text.length;
    const interval = window.setInterval(() => {
      setConfessionTypedCount((prev) => {
        if (prev >= fullLen) {
          window.clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 20);
    return () => window.clearInterval(interval);
  }, [activeConfessionFrame]);

  const handleAdvanceConfessionDialog = () => {
    if (confessionSequence?.step !== 'dialog' || !activeConfessionFrame) return;
    if (confessionTypedCount < activeConfessionFrame.text.length) {
      setConfessionTypedCount(activeConfessionFrame.text.length);
      return;
    }
    const nextIdx = confessionSequence.dialogIdx + 1;
    if (nextIdx < CASE_DATA.confessionDialogs.length) {
      setConfessionSequence({ step: 'dialog', dialogIdx: nextIdx });
    } else {
      setConfessionSequence(null);
      completeConfession();
      triggerCheckpointOverlay('cp_culprit_captured');
    }
  };

  const activePromotionFrame =
    promotionSequence?.step === 'dialog'
      ? CASE_DATA.promotionDialogs[promotionSequence.dialogIdx] ?? null
      : null;

  useEffect(() => {
    if (!activePromotionFrame) return;
    setPromotionTypedCount(0);
    const fullLen = activePromotionFrame.text.length;
    const interval = window.setInterval(() => {
      setPromotionTypedCount((prev) => {
        if (prev >= fullLen) {
          window.clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 20);
    return () => window.clearInterval(interval);
  }, [activePromotionFrame]);

  const handleAdvancePromotionDialog = () => {
    if (promotionSequence?.step !== 'dialog' || !activePromotionFrame) return;
    if (promotionTypedCount < activePromotionFrame.text.length) {
      setPromotionTypedCount(activePromotionFrame.text.length);
      return;
    }
    const nextIdx = promotionSequence.dialogIdx + 1;
    if (nextIdx < CASE_DATA.promotionDialogs.length) {
      setPromotionSequence({ step: 'dialog', dialogIdx: nextIdx });
    } else {
      completePromotionIntro();
      setPromotionSequence({ step: 'summary_modal', dialogIdx: 0 });
    }
  };

  const activeResultSequence = activeResultFlow
    ? CASE_DATA.evidenceResults[activeResultFlow.evidenceId] ?? null
    : null;
  const activeResultDialogFrame =
    activeResultFlow &&
    activeResultFlow.step === 'dialog' &&
    activeResultSequence
      ? activeResultSequence.dialogs[activeResultFlow.dialogIdx] ?? null
      : null;

  useEffect(() => {
    if (!activeResultDialogFrame) return;
    setResultTypedCount(0);
    const fullLen = activeResultDialogFrame.text.length;
    const interval = window.setInterval(() => {
      setResultTypedCount((prev) => {
        if (prev >= fullLen) {
          window.clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 20);
    return () => window.clearInterval(interval);
  }, [activeResultDialogFrame]);

  const activeInterrogationSuspect = activeInterrogation
    ? CASE_DATA.suspects.find((s) => s.id === activeInterrogation.suspectId) ?? null
    : null;
  const activeInterrogationDialogs =
    activeInterrogation && activeInterrogationSuspect
      ? activeInterrogation.phase === 2 &&
        activeInterrogationSuspect.phase2InterrogationDialogs
        ? activeInterrogationSuspect.phase2InterrogationDialogs
        : activeInterrogationSuspect.interrogationDialogs
      : [];
  const activeInterrogationFrame =
    activeInterrogation && activeInterrogationSuspect
      ? activeInterrogationDialogs[activeInterrogation.dialogIdx] ?? null
      : null;

  useEffect(() => {
    if (!activeInterrogationFrame) return;
    setInterrogateTypedCount(0);
    const fullLen = activeInterrogationFrame.text.length;
    const interval = window.setInterval(() => {
      setInterrogateTypedCount((prev) => {
        if (prev >= fullLen) {
          window.clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 20);
    return () => window.clearInterval(interval);
  }, [activeInterrogationFrame]);

  const handleAdvanceInterrogation = () => {
    if (!activeInterrogation || !activeInterrogationSuspect || !activeInterrogationFrame) {
      return;
    }
    if (interrogateTypedCount < activeInterrogationFrame.text.length) {
      setInterrogateTypedCount(activeInterrogationFrame.text.length);
      return;
    }
    const nextIdx = activeInterrogation.dialogIdx + 1;
    if (nextIdx < activeInterrogationDialogs.length) {
      setActiveInterrogation({ ...activeInterrogation, dialogIdx: nextIdx });
    } else {
      const finishedSuspectId = activeInterrogation.suspectId;
      const finishedPhase = activeInterrogation.phase;
      setActiveInterrogation(null);

      if (finishedPhase === 1) {
        if (finishedSuspectId === 'suspect_brando' && !brandoFollowupCompleted) {
          unlockTkp2LahanSawit();
          setBrandoPostSequence({ step: 'new_tkp_modal', dialogIdx: 0 });
        } else {
          triggerCheckpointOverlay(`cp_talk_${finishedSuspectId}`);
        }
      } else {
        if (finishedSuspectId === 'suspect_kang_owi' && !smokerClueUnlocked) {
          setTearSmokerTypedCount(0);
          setTearSmokerSequence({ step: 'dialog', dialogIdx: 0 });
        } else if (
          finishedSuspectId === 'suspect_brando' &&
          !brandoPhase2Completed
        ) {
          setBrandoPhase2TypedCount(0);
          setBrandoPhase2Sequence({ step: 'dialog', dialogIdx: 0 });
        }
      }
    }
  };

  const activeBrandoFollowupFrame =
    brandoPostSequence?.step === 'ferdy_dialog'
      ? CASE_DATA.brandoFollowupDialogs[brandoPostSequence.dialogIdx] ?? null
      : null;

  useEffect(() => {
    if (!activeBrandoFollowupFrame) return;
    setBrandoFollowupTypedCount(0);
    const fullLen = activeBrandoFollowupFrame.text.length;
    const interval = window.setInterval(() => {
      setBrandoFollowupTypedCount((prev) => {
        if (prev >= fullLen) {
          window.clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 20);
    return () => window.clearInterval(interval);
  }, [activeBrandoFollowupFrame]);

  const handleAdvanceBrandoFollowup = () => {
    if (brandoPostSequence?.step !== 'ferdy_dialog' || !activeBrandoFollowupFrame) {
      return;
    }
    if (brandoFollowupTypedCount < activeBrandoFollowupFrame.text.length) {
      setBrandoFollowupTypedCount(activeBrandoFollowupFrame.text.length);
      return;
    }
    const nextIdx = brandoPostSequence.dialogIdx + 1;
    if (nextIdx < CASE_DATA.brandoFollowupDialogs.length) {
      setBrandoPostSequence({ step: 'ferdy_dialog', dialogIdx: nextIdx });
    } else {
      setBrandoPostSequence({ step: 'relation_modal', dialogIdx: 0 });
    }
  };

  const activeTearSmokerFrame =
    tearSmokerSequence?.step === 'dialog'
      ? CASE_DATA.tearSmokerDialogs[tearSmokerSequence.dialogIdx] ?? null
      : null;

  useEffect(() => {
    if (!activeTearSmokerFrame) return;
    setTearSmokerTypedCount(0);
    const fullLen = activeTearSmokerFrame.text.length;
    const interval = window.setInterval(() => {
      setTearSmokerTypedCount((prev) => {
        if (prev >= fullLen) {
          window.clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 20);
    return () => window.clearInterval(interval);
  }, [activeTearSmokerFrame]);

  const handleAdvanceTearSmoker = () => {
    if (tearSmokerSequence?.step !== 'dialog' || !activeTearSmokerFrame) return;
    if (tearSmokerTypedCount < activeTearSmokerFrame.text.length) {
      setTearSmokerTypedCount(activeTearSmokerFrame.text.length);
      return;
    }
    const nextIdx = tearSmokerSequence.dialogIdx + 1;
    if (nextIdx < CASE_DATA.tearSmokerDialogs.length) {
      setTearSmokerSequence({ step: 'dialog', dialogIdx: nextIdx });
    } else {
      setTearSmokerSequence({ step: 'modal', dialogIdx: 0 });
    }
  };

  const activeBrandoPhase2Frame =
    brandoPhase2Sequence?.step === 'dialog'
      ? CASE_DATA.brandoPhase2FollowupDialogs[brandoPhase2Sequence.dialogIdx] ?? null
      : null;

  useEffect(() => {
    if (!activeBrandoPhase2Frame) return;
    setBrandoPhase2TypedCount(0);
    const fullLen = activeBrandoPhase2Frame.text.length;
    const interval = window.setInterval(() => {
      setBrandoPhase2TypedCount((prev) => {
        if (prev >= fullLen) {
          window.clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 20);
    return () => window.clearInterval(interval);
  }, [activeBrandoPhase2Frame]);

  const handleAdvanceBrandoPhase2 = () => {
    if (brandoPhase2Sequence?.step !== 'dialog' || !activeBrandoPhase2Frame) return;
    if (brandoPhase2TypedCount < activeBrandoPhase2Frame.text.length) {
      setBrandoPhase2TypedCount(activeBrandoPhase2Frame.text.length);
      return;
    }
    const nextIdx = brandoPhase2Sequence.dialogIdx + 1;
    if (nextIdx < CASE_DATA.brandoPhase2FollowupDialogs.length) {
      setBrandoPhase2Sequence({ step: 'dialog', dialogIdx: nextIdx });
    } else {
      setBrandoPhase2Sequence({ step: 'smoker_modal', dialogIdx: 0 });
    }
  };

  const finishEvidenceResultFlow = (evidenceId: string) => {
    markEvidenceResultViewed(evidenceId);
    setActiveResultFlow(null);
    if (evidenceId === 'ev_robekkan_kertas') {
      setBoardTab('suspects');
    } else {
      setBoardTab('tkp');
    }
    triggerCheckpointOverlay(`cp_${evidenceId}`);
  };

  const handleAdvanceResultDialog = () => {
    if (!activeResultFlow || !activeResultSequence || !activeResultDialogFrame) return;
    if (resultTypedCount < activeResultDialogFrame.text.length) {
      setResultTypedCount(activeResultDialogFrame.text.length);
      return;
    }
    const nextIdx = activeResultFlow.dialogIdx + 1;
    if (nextIdx < activeResultSequence.dialogs.length) {
      setActiveResultFlow({ ...activeResultFlow, dialogIdx: nextIdx });
    } else if (activeResultSequence.modals.length > 0) {
      setActiveResultFlow({
        ...activeResultFlow,
        step: 'modal',
        modalIdx: 0,
      });
    } else {
      finishEvidenceResultFlow(activeResultFlow.evidenceId);
    }
  };

  const startEvidenceResultFlow = (evidenceId: string) => {
    const seq = CASE_DATA.evidenceResults[evidenceId];
    if (!seq) {
      setDetailModalEvidenceId(evidenceId);
      return;
    }
    setSelectedEvidenceId(evidenceId);
    setResultTypedCount(0);
    if (seq.dialogs.length > 0) {
      setActiveResultFlow({
        evidenceId,
        step: 'dialog',
        dialogIdx: 0,
        modalIdx: 0,
      });
    } else if (seq.modals.length > 0) {
      setActiveResultFlow({
        evidenceId,
        step: 'modal',
        dialogIdx: 0,
        modalIdx: 0,
      });
    } else {
      finishEvidenceResultFlow(evidenceId);
    }
  };

  useEffect(() => {
    if (focusedLabEvidenceId) {
      setSelectedEvidenceId(focusedLabEvidenceId);
      setFocusedLabEvidenceId(null);
    }
  }, [focusedLabEvidenceId, setFocusedLabEvidenceId]);

  const regenCountdown = secondsUntilNextEnergy(energy, lastRegenAt, now, GAME_CONFIG);
  const isEnergyFull = energy >= GAME_CONFIG.economy.maxEnergy;
  const energyPercent = Math.min(
    100,
    Math.max(0, (energy / GAME_CONFIG.economy.maxEnergy) * 100)
  );

  const tkp1BestScore = bestScoreByScene[CASE_DATA.scene.id] ?? 0;
  const tkp1CumulativeScore = cumulativeScoreByScene[CASE_DATA.scene.id] ?? 0;
  const tkp1Stars = calculateStarsFromScore(tkp1CumulativeScore, GAME_CONFIG);
  const tkp1StarFills = calculateStarFillPercentages(tkp1CumulativeScore, GAME_CONFIG);
  const tkp1NextThreshold = getNextStarThreshold(tkp1CumulativeScore, GAME_CONFIG);
  const tkp1EnergyCost = getTkpEnergyCost(tkp1Stars, GAME_CONFIG);
  const hasEnoughEnergyTkp1 = canEnterTkp(energy, GAME_CONFIG, tkp1EnergyCost);

  const tkp2SceneId = CASE_DATA.scene2?.id ?? 'tkp-2';
  const tkp2BestScore = bestScoreByScene[tkp2SceneId] ?? 0;
  const tkp2CumulativeScore = cumulativeScoreByScene[tkp2SceneId] ?? 0;
  const tkp2Stars = calculateStarsFromScore(tkp2CumulativeScore, GAME_CONFIG);
  const tkp2StarFills = calculateStarFillPercentages(tkp2CumulativeScore, GAME_CONFIG);
  const tkp2NextThreshold = getNextStarThreshold(tkp2CumulativeScore, GAME_CONFIG);
  const tkp2EnergyCost = getTkpEnergyCost(tkp2Stars, GAME_CONFIG);
  const hasEnoughEnergyTkp2 = canEnterTkp(energy, GAME_CONFIG, tkp2EnergyCost);

  const tkp3SceneId = CASE_DATA.scene3?.id ?? 'tkp-3';
  const tkp3BestScore = bestScoreByScene[tkp3SceneId] ?? 0;
  const tkp3CumulativeScore = cumulativeScoreByScene[tkp3SceneId] ?? 0;
  const tkp3Stars = calculateStarsFromScore(tkp3CumulativeScore, GAME_CONFIG);
  const tkp3StarFills = calculateStarFillPercentages(tkp3CumulativeScore, GAME_CONFIG);
  const tkp3NextThreshold = getNextStarThreshold(tkp3CumulativeScore, GAME_CONFIG);
  const tkp3EnergyCost = getTkpEnergyCost(tkp3Stars, GAME_CONFIG);
  const hasEnoughEnergyTkp3 = canEnterTkp(energy, GAME_CONFIG, tkp3EnergyCost);

  const maxThreshold =
    GAME_CONFIG.economy.starThresholds[GAME_CONFIG.economy.starThresholds.length - 1] ??
    2000000;
  const allCluesUnlocked = isChapterOneComplete(unlockedClueIds, CASE_DATA);

  const collectedEvidenceList = CASE_DATA.evidence.filter((ev) => {
    const status = evidenceStates[ev.id]?.status;
    return status && status !== 'uncollected';
  });

  const tkp1CollectedEvidenceList = collectedEvidenceList.filter(
    (ev) => ev.sceneId === 'tkp-1'
  );
  const tkp2CollectedEvidenceList = collectedEvidenceList.filter(
    (ev) => ev.sceneId === 'tkp-2' || ev.id === 'ev_robekkan_kertas'
  );
  const tkp3CollectedEvidenceList = collectedEvidenceList.filter(
    (ev) => ev.sceneId === 'tkp-3'
  );

  const discoveredSuspects = CASE_DATA.suspects.filter((s) =>
    viewedEvidenceResultIds.includes(s.unlockedByEvidenceId)
  );

  const discoveredTraits = CASE_DATA.perpetratorTraits.filter((t) =>
    t.unlockedByFlag === 'smokerClueUnlocked'
      ? smokerClueUnlocked
      : viewedEvidenceResultIds.includes(t.unlockedByEvidenceId)
  );

  const kangOwiPhase2Unlocked = viewedEvidenceResultIds.includes('ev_robekkan_kertas');
  const brandoPhase2Unlocked = smokerClueUnlocked;

  const victimIdentified = viewedEvidenceResultIds.includes('ev_mayat');

  const tkp1HasUncollected = ['ev_mayat', 'ev_cctv', 'ev_dokumen'].some(
    (id) => (evidenceStates[id]?.status ?? 'uncollected') === 'uncollected'
  );
  const tkp2HasUncollected =
    tkp2Unlocked && (evidenceStates.ev_koper?.status ?? 'uncollected') === 'uncollected';
  const tkp3HasUncollected =
    tkp3Unlocked &&
    (evidenceStates.ev_tongkat_bisbol?.status ?? 'uncollected') === 'uncollected';

  const tkpHasRedDot = tkp1HasUncollected || tkp2HasUncollected || tkp3HasUncollected;
  const suspectsHasRedDot =
    (captureSessionReady && !capturedSuspectId) ||
    discoveredSuspects.some((s) => {
      if (s.id === 'suspect_sutardi') return false;
      if (!talkedSuspectIds.includes(s.id)) return true;
      if (
        s.id === 'suspect_kang_owi' &&
        kangOwiPhase2Unlocked &&
        !talkedPhase2SuspectIds.includes(s.id)
      ) {
        return true;
      }
      if (
        s.id === 'suspect_brando' &&
        brandoPhase2Unlocked &&
        !talkedPhase2SuspectIds.includes(s.id)
      ) {
        return true;
      }
      return false;
    });
  const evidenceHasRedDot = collectedEvidenceList.some(
    (ev) => evidenceStates[ev.id]?.status === 'collected'
  );
  const labHasRedDot = collectedEvidenceList.some((ev) => {
    const st = evidenceStates[ev.id]?.status;
    return (
      st === 'collected' ||
      (st === 'analyzed' && !viewedEvidenceResultIds.includes(ev.id))
    );
  });

  const activeLabEvidence =
    collectedEvidenceList.find((ev) => ev.id === selectedEvidenceId) ??
    collectedEvidenceList.find((ev) => evidenceStates[ev.id]?.status === 'analyzing') ??
    collectedEvidenceList[0] ??
    null;

  const activeSpecialistId: CharacterId = activeLabEvidence
    ? activeLabEvidence.labSpecialistId
    : 'gheeia';
  const activeSpecialist =
    CASE_DATA.characters.find((c) => c.id === activeSpecialistId) ??
    CASE_DATA.characters.find((c) => c.id === 'gheeia')!;

  const partnerIndex = Math.max(
    0,
    CASE_DATA.characters.findIndex((c) => c.id === selectedPartnerId)
  );
  const partnerTotal = CASE_DATA.characters.length;
  const prevPartner =
    CASE_DATA.characters[(partnerIndex - 1 + partnerTotal) % partnerTotal];
  const selectedPartner = CASE_DATA.characters[partnerIndex] ?? CASE_DATA.characters[0];
  const nextPartner = CASE_DATA.characters[(partnerIndex + 1) % partnerTotal];

  const cyclePartner = (dir: -1 | 1) => {
    const nextIdx = (partnerIndex + dir + partnerTotal) % partnerTotal;
    setSelectedPartner(CASE_DATA.characters[nextIdx].id);
  };

  const itemTotal = LOCKED_SHOP_ITEMS.length;
  const prevLockedItem = LOCKED_SHOP_ITEMS[(lockedItemIndex - 1 + itemTotal) % itemTotal];
  const activeLockedItem = LOCKED_SHOP_ITEMS[lockedItemIndex];
  const nextLockedItem = LOCKED_SHOP_ITEMS[(lockedItemIndex + 1) % itemTotal];

  const cycleLockedItem = (dir: -1 | 1) => {
    setLockedItemIndex((prev) => (prev + dir + itemTotal) % itemTotal);
  };

  const shopItemTotal = GAMEPLAY_SHOP_ITEMS.length;
  const prevShopItem =
    GAMEPLAY_SHOP_ITEMS[(shopItemIndex - 1 + shopItemTotal) % shopItemTotal];
  const activeShopItem = GAMEPLAY_SHOP_ITEMS[shopItemIndex];
  const nextShopItem = GAMEPLAY_SHOP_ITEMS[(shopItemIndex + 1) % shopItemTotal];

  const cycleShopItem = (dir: -1 | 1) => {
    setShopItemIndex((prev) => (prev + dir + shopItemTotal) % shopItemTotal);
  };

  const getPartnerCooldownRemainingMs = (partnerId: CharacterId): number => {
    if (partnerId === 'ferdy') return 0;
    const until = partnerCooldownUntil?.[partnerId] ?? 0;
    return Math.max(0, until - now);
  };

  const selectedPartnerCooldownMs = getPartnerCooldownRemainingMs(selectedPartner.id);
  const selectedPartnerOnCooldown = selectedPartnerCooldownMs > 0;

  const detailEvidence = detailModalEvidenceId
    ? CASE_DATA.evidence.find((e) => e.id === detailModalEvidenceId) ?? null
    : null;
  const detailClue = detailEvidence
    ? CASE_DATA.clues.find((c) => c.id === detailEvidence.clueId) ?? null
    : null;

  const tabs: Array<{
    id: BoardTab;
    label: string;
    icon: React.ReactNode;
    hasRedDot: boolean;
  }> = [
    {
      id: 'tkp',
      label: 'TKP',
      icon: <MapPin className="w-4 h-4" />,
      hasRedDot: tkpHasRedDot,
    },
    {
      id: 'suspects',
      label: 'Tersangka',
      icon: <Users className="w-4 h-4" />,
      hasRedDot: suspectsHasRedDot,
    },
    {
      id: 'evidence',
      label: 'Barang Bukti',
      icon: <Briefcase className="w-4 h-4" />,
      hasRedDot: evidenceHasRedDot,
    },
    {
      id: 'lab',
      label: 'Lab',
      icon: <Microscope className="w-4 h-4" />,
      hasRedDot: labHasRedDot,
    },
  ];

  // Evidence mini cards strictly inside the wooden corkboard frame around TKP 1 (242, 118)
  const evidenceSurroundingSpots = [
    { left: '28.5%', top: '11.5%', rot: '-rotate-3', x2: 305, y2: 65 },
    { left: '33%', top: '22%', rot: 'rotate-3', x2: 350, y2: 124 },
    { left: '28.5%', top: '34%', rot: '-rotate-2', x2: 305, y2: 191 },
  ];

  // Evidence mini cards strictly inside the wooden corkboard frame around TKP 2 (730, 124)
  const tkp2EvidenceSpots = [
    { left: '76%', top: '10.5%', rot: 'rotate-3', x2: 778, y2: 72 },
    { left: '77%', top: '31%', rot: '-rotate-3', x2: 788, y2: 188 },
  ];

  // Evidence mini card strictly inside the wooden corkboard frame around TKP 3 (734, 345)
  const tkp3EvidenceSpots = [
    { left: '77%', top: '57.5%', rot: 'rotate-3', x2: 788, y2: 336 },
  ];

  const renderEnergyBar = () => (
    <div className="px-3.5 py-1.5 rounded-full bg-[#111827]/95 text-slate-100 border border-slate-700/80 shadow-lg flex items-center gap-2.5">
      <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />
      <div className="w-20 sm:w-28 h-2 rounded-full bg-slate-800 overflow-hidden">
        <div
          className="h-full bg-emerald-500 transition-all duration-300"
          style={{ width: `${energyPercent}%` }}
        />
      </div>
      <span className="text-xs font-bold font-mono-tabular whitespace-nowrap text-slate-100">
        {energy}/{GAME_CONFIG.economy.maxEnergy}
      </span>
      {!isEnergyFull && (
        <span className="text-[10px] font-mono-tabular text-slate-400">
          +{regenCountdown}d
        </span>
      )}
    </div>
  );

  const getPolaroidFocusClass = (id: string) => {
    if (hoveredPolaroidId === null) return 'opacity-100';
    return hoveredPolaroidId === id
      ? 'opacity-100 scale-110 z-30'
      : 'opacity-50';
  };

  const renderTkpCarousels = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
      {/* STACKED PARTNER CAROUSEL (2-Minute Cooldown on non-Ferdy partners) */}
      <div className="flex flex-col items-center gap-2">
        <span className="text-xs font-bold text-amber-400 tracking-wide">
          Pilih Partner
        </span>

        <div className="relative w-full h-44 flex items-center justify-center">
          {/* Left Peeking Card */}
          {(() => {
            const prevCooldownMs = getPartnerCooldownRemainingMs(prevPartner.id);
            const prevCooling = prevCooldownMs > 0;
            return (
              <button
                type="button"
                onClick={() => cyclePartner(-1)}
                className="absolute left-1/2 -translate-x-[112%] w-28 h-36 rounded-2xl bg-[#11192c] border border-slate-700/80 shadow-xl overflow-hidden opacity-60 scale-[0.86] hover:opacity-85 transition-all cursor-pointer z-10 flex flex-col"
                aria-label="Partner sebelumnya"
              >
                <div className="relative h-20 w-full overflow-hidden">
                  <img
                    src={CHARACTER_PORTRAITS[prevPartner.id]}
                    alt={prevPartner.name}
                    referrerPolicy="no-referrer"
                    className={`w-full h-full object-cover object-top ${
                      prevCooling ? 'grayscale brightness-50' : 'brightness-75'
                    }`}
                  />
                  {prevCooling && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/45">
                      <span className="px-1.5 py-0.5 rounded bg-black/80 text-[10px] font-mono-tabular font-bold text-amber-300">
                        {formatDurationClock(prevCooldownMs)}
                      </span>
                    </div>
                  )}
                  <span className="absolute inset-0 flex items-center justify-start pl-1.5 text-white/90">
                    <ChevronLeft className="w-5 h-5 drop-shadow" />
                  </span>
                </div>
                <div className="p-1.5 text-center">
                  <p className="text-[10px] font-bold text-slate-300 truncate">
                    {prevPartner.name}
                  </p>
                </div>
              </button>
            );
          })()}

          {/* Center Active Stacked Card */}
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedPartner.id}
              initial={{ opacity: 0, scale: 0.9, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: -4 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className={`relative z-30 w-36 h-42 rounded-2xl bg-[#162138] border shadow-[0_18px_38px_rgba(0,0,0,0.85)] overflow-hidden flex flex-col ${
                selectedPartnerOnCooldown
                  ? 'border-slate-500/80'
                  : 'border-amber-400/70'
              }`}
            >
              <div className="relative h-24 w-full overflow-hidden bg-slate-900">
                <img
                  src={CHARACTER_PORTRAITS[selectedPartner.id]}
                  alt={selectedPartner.name}
                  referrerPolicy="no-referrer"
                  className={`w-full h-full object-cover object-top ${
                    selectedPartnerOnCooldown ? 'grayscale brightness-50' : ''
                  }`}
                />
                {selectedPartnerOnCooldown && (
                  <div className="absolute inset-0 bg-black/45 flex flex-col items-center justify-center gap-0.5">
                    <Clock className="w-4 h-4 text-amber-400" />
                    <span className="font-mono-tabular text-xs font-extrabold text-amber-300">
                      {formatDurationClock(selectedPartnerCooldownMs)}
                    </span>
                  </div>
                )}
              </div>
              <div className="flex-1 p-2 flex flex-col items-center justify-center text-center bg-[#0f172a]">
                <p className="text-xs font-extrabold text-white truncate max-w-full">
                  {selectedPartner.name}
                </p>
                {selectedPartnerOnCooldown ? (
                  <p className="text-[9px] font-bold text-rose-300 mt-0.5 leading-tight">
                    Cooldown · {formatDurationClock(selectedPartnerCooldownMs)}
                  </p>
                ) : (
                  <p className="text-[9px] font-semibold text-amber-300 mt-0.5 flex items-center gap-1 leading-tight">
                    <Sparkles className="w-2.5 h-2.5 shrink-0 text-amber-400" />
                    <span className="truncate max-w-[116px]">
                      {selectedPartner.id === 'ferdy'
                        ? 'Tanpa Cooldown'
                        : selectedPartner.partnerPerkLabel}
                    </span>
                  </p>
                )}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Right Peeking Card */}
          {(() => {
            const nextCooldownMs = getPartnerCooldownRemainingMs(nextPartner.id);
            const nextCooling = nextCooldownMs > 0;
            return (
              <button
                type="button"
                onClick={() => cyclePartner(1)}
                className="absolute left-1/2 translate-x-[12%] w-28 h-36 rounded-2xl bg-[#11192c] border border-slate-700/80 shadow-xl overflow-hidden opacity-60 scale-[0.86] hover:opacity-85 transition-all cursor-pointer z-10 flex flex-col"
                aria-label="Partner berikutnya"
              >
                <div className="relative h-20 w-full overflow-hidden">
                  <img
                    src={CHARACTER_PORTRAITS[nextPartner.id]}
                    alt={nextPartner.name}
                    referrerPolicy="no-referrer"
                    className={`w-full h-full object-cover object-top ${
                      nextCooling ? 'grayscale brightness-50' : 'brightness-75'
                    }`}
                  />
                  {nextCooling && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/45">
                      <span className="px-1.5 py-0.5 rounded bg-black/80 text-[10px] font-mono-tabular font-bold text-amber-300">
                        {formatDurationClock(nextCooldownMs)}
                      </span>
                    </div>
                  )}
                  <span className="absolute inset-0 flex items-center justify-end pr-1.5 text-white/90">
                    <ChevronRight className="w-5 h-5 drop-shadow" />
                  </span>
                </div>
                <div className="p-1.5 text-center">
                  <p className="text-[10px] font-bold text-slate-300 truncate">
                    {nextPartner.name}
                  </p>
                </div>
              </button>
            );
          })()}
        </div>
      </div>

      {/* STACKED ITEM CAROUSEL (Locked in Case 1 -> Interactive 3-Item Shop once Economy Unlocks) */}
      <div className="flex flex-col items-center gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-300 tracking-wide">
            Pilih Item
          </span>
          {economyUnlocked && (
            <span className="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/35 text-[10px] font-mono-tabular font-bold text-amber-300 flex items-center gap-1">
              <Coins className="w-2.5 h-2.5" />
              {coins.toLocaleString('id-ID')}
            </span>
          )}
        </div>

        {!economyUnlocked ? (
          <div className="relative w-full h-44 flex items-center justify-center">
            {/* Left Peeking Item Card */}
            <button
              type="button"
              onClick={() => cycleLockedItem(-1)}
              className="absolute left-1/2 -translate-x-[112%] w-28 h-36 rounded-2xl bg-[#11192c] border border-slate-800 shadow-xl overflow-hidden opacity-55 scale-[0.86] hover:opacity-80 transition-all cursor-pointer z-10 flex flex-col"
              aria-label="Item sebelumnya"
            >
              <div className="relative h-20 w-full bg-slate-900/90 flex items-center justify-center">
                <Lock className="w-5 h-5 text-slate-500" />
                <span className="absolute inset-0 flex items-center justify-start pl-1.5 text-slate-300">
                  <ChevronLeft className="w-5 h-5" />
                </span>
              </div>
              <div className="p-1.5 text-center">
                <p className="text-[10px] font-bold text-slate-400 truncate">
                  {prevLockedItem.name}
                </p>
              </div>
            </button>

            {/* Center Locked Item Card */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeLockedItem.id}
                initial={{ opacity: 0, scale: 0.9, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.92, y: -4 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-30 w-36 h-42 rounded-2xl bg-[#131d33] border border-slate-600/80 shadow-[0_18px_38px_rgba(0,0,0,0.85)] overflow-hidden flex flex-col"
              >
                <div className="h-20 w-full bg-gradient-to-br from-slate-800 to-slate-950 flex flex-col items-center justify-center gap-1">
                  <Lock className="w-6 h-6 text-slate-400" />
                  <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                    Terkunci
                  </span>
                </div>
                <div className="flex-1 p-2 flex flex-col items-center justify-between text-center bg-[#0f172a]">
                  <div>
                    <p className="text-[11px] font-extrabold text-slate-100 truncate max-w-[120px]">
                      {activeLockedItem.name}
                    </p>
                    <p className="text-[9px] text-slate-400 truncate max-w-[120px]">
                      {activeLockedItem.benefit}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled
                    className="w-full py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-500 text-[10px] font-bold cursor-not-allowed"
                  >
                    Beli
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Right Peeking Item Card */}
            <button
              type="button"
              onClick={() => cycleLockedItem(1)}
              className="absolute left-1/2 translate-x-[12%] w-28 h-36 rounded-2xl bg-[#11192c] border border-slate-800 shadow-xl overflow-hidden opacity-55 scale-[0.86] hover:opacity-80 transition-all cursor-pointer z-10 flex flex-col"
              aria-label="Item berikutnya"
            >
              <div className="relative h-20 w-full bg-slate-900/90 flex items-center justify-center">
                <Lock className="w-5 h-5 text-slate-500" />
                <span className="absolute inset-0 flex items-center justify-end pr-1.5 text-slate-300">
                  <ChevronRight className="w-5 h-5" />
                </span>
              </div>
              <div className="p-1.5 text-center">
                <p className="text-[10px] font-bold text-slate-400 truncate">
                  {nextLockedItem.name}
                </p>
              </div>
            </button>
          </div>
        ) : (
          (() => {
            const activeOwned = itemInventory[activeShopItem.id] ?? 0;
            const isSelected = selectedGameplayItemId === activeShopItem.id;
            const canBuy = coins >= activeShopItem.price;
            return (
              <div className="relative w-full h-44 flex items-center justify-center">
                {/* Left Peeking Shop Item */}
                <button
                  type="button"
                  onClick={() => cycleShopItem(-1)}
                  className="absolute left-1/2 -translate-x-[112%] w-28 h-36 rounded-2xl bg-[#11192c] border border-slate-700/80 shadow-xl overflow-hidden opacity-60 scale-[0.86] hover:opacity-85 transition-all cursor-pointer z-10 flex flex-col"
                  aria-label="Item sebelumnya"
                >
                  <div className="relative h-20 w-full bg-slate-900/90 flex items-center justify-center text-amber-400/80">
                    {renderShopItemIcon(prevShopItem.id, 'w-6 h-6')}
                    <span className="absolute inset-0 flex items-center justify-start pl-1.5 text-slate-200">
                      <ChevronLeft className="w-5 h-5" />
                    </span>
                  </div>
                  <div className="p-1.5 text-center">
                    <p className="text-[10px] font-bold text-slate-300 truncate">
                      {prevShopItem.name}
                    </p>
                  </div>
                </button>

                {/* Center Active Shop Item Card */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeShopItem.id}
                    initial={{ opacity: 0, scale: 0.9, y: 6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.92, y: -4 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className={`relative z-30 w-40 h-44 rounded-2xl bg-[#131d33] border shadow-[0_18px_38px_rgba(0,0,0,0.85)] overflow-hidden flex flex-col ${
                      isSelected ? 'border-orange-400 ring-2 ring-orange-400/50' : 'border-amber-500/45'
                    }`}
                  >
                    <div className="relative h-16 w-full bg-gradient-to-br from-slate-800 to-slate-950 flex items-center justify-center text-amber-400 shrink-0">
                      {renderShopItemIcon(activeShopItem.id, 'w-7 h-7')}
                      <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/75 border border-slate-700 text-[9px] font-mono-tabular font-bold text-slate-200">
                        Stok: {activeOwned}
                      </span>
                    </div>
                    <div className="flex-1 p-2 flex flex-col items-center justify-between text-center bg-[#0f172a]">
                      <div className="w-full">
                        <p className="text-[11px] font-extrabold text-white truncate">
                          {activeShopItem.name}
                        </p>
                        <p className="text-[9px] text-amber-200/90 leading-tight line-clamp-2 mt-0.5">
                          {activeShopItem.benefit}
                        </p>
                      </div>
                      <div className="w-full grid grid-cols-2 gap-1 pt-1">
                        <button
                          type="button"
                          disabled={!canBuy}
                          onClick={() => buyGameplayItem(activeShopItem.id)}
                          className={`py-1 px-1 rounded-lg text-[9px] font-extrabold transition-colors flex items-center justify-center gap-0.5 ${
                            canBuy
                              ? 'bg-slate-800 hover:bg-slate-700 border border-amber-400/50 text-amber-300 cursor-pointer'
                              : 'bg-slate-900 border border-slate-800 text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          <Coins className="w-2.5 h-2.5 shrink-0" />
                          <span>{activeShopItem.price}</span>
                        </button>
                        <button
                          type="button"
                          disabled={activeOwned <= 0}
                          onClick={() =>
                            setSelectedGameplayItem(isSelected ? null : activeShopItem.id)
                          }
                          className={`py-1 px-1 rounded-lg text-[9px] font-extrabold transition-colors flex items-center justify-center gap-0.5 ${
                            isSelected
                              ? 'bg-orange-500 hover:bg-orange-400 text-slate-950 cursor-pointer'
                              : activeOwned > 0
                              ? 'bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer'
                              : 'bg-slate-900 border border-slate-800 text-slate-600 cursor-not-allowed'
                          }`}
                        >
                          {isSelected && <Check className="w-2.5 h-2.5 shrink-0" />}
                          <span>{isSelected ? 'Dipilih' : 'Pakai'}</span>
                        </button>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>

                {/* Right Peeking Shop Item */}
                <button
                  type="button"
                  onClick={() => cycleShopItem(1)}
                  className="absolute left-1/2 translate-x-[12%] w-28 h-36 rounded-2xl bg-[#11192c] border border-slate-700/80 shadow-xl overflow-hidden opacity-60 scale-[0.86] hover:opacity-85 transition-all cursor-pointer z-10 flex flex-col"
                  aria-label="Item berikutnya"
                >
                  <div className="relative h-20 w-full bg-slate-900/90 flex items-center justify-center text-amber-400/80">
                    {renderShopItemIcon(nextShopItem.id, 'w-6 h-6')}
                    <span className="absolute inset-0 flex items-center justify-end pr-1.5 text-slate-200">
                      <ChevronRight className="w-5 h-5" />
                    </span>
                  </div>
                  <div className="p-1.5 text-center">
                    <p className="text-[10px] font-bold text-slate-300 truncate">
                      {nextShopItem.name}
                    </p>
                  </div>
                </button>
              </div>
            );
          })()
        )}
      </div>
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="relative flex-1 w-full h-full flex flex-col overflow-hidden bg-[#05070c] select-none"
    >
      {/* DARK MODE TOP BAR */}
      {zoomedTkpId === null && (
        <header className="relative z-20 shrink-0 px-4 sm:px-6 py-2.5 bg-[#070b13]/95 border-b border-slate-800/80 flex items-center justify-between gap-3">
          {economyUnlocked ? (
            <button
              type="button"
              onClick={() => setShowProfileModal(true)}
              className="px-3.5 py-1.5 rounded-full bg-[#111827] hover:bg-slate-800/90 border border-amber-500/45 text-slate-100 font-semibold text-xs flex items-center gap-2.5 shadow cursor-pointer transition-colors"
              title="Lihat Profil & Progres Level"
            >
              <span className="px-2 py-0.5 rounded-full bg-orange-500 text-slate-950 font-mono-tabular font-extrabold text-[10px] leading-none">
                Lv.{level}
              </span>
              <div className="flex flex-col items-start min-w-[90px]">
                <span className="truncate max-w-[165px] leading-tight">
                  {player.rank} {player.name || 'Detektif'}
                </span>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden mt-1">
                  <div
                    className="h-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-300"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.round((xp / Math.max(1, requiredXpForNextLevel(level))) * 100)
                      )}%`,
                    }}
                  />
                </div>
              </div>
            </button>
          ) : (
            <div className="px-4 py-1.5 rounded-full bg-[#111827] border border-slate-700/80 text-slate-100 font-semibold text-xs flex items-center gap-2 shadow">
              <User className="w-3.5 h-3.5 text-amber-400" />
              <span className="truncate max-w-[180px]">
                {player.rank} {player.name || 'Detektif'}
              </span>
            </div>
          )}

          <div className="flex items-center gap-2 sm:gap-2.5">
            {renderEnergyBar()}

            {economyUnlocked && (
              <div className="px-3.5 py-1.5 rounded-full bg-[#111827] border border-amber-500/45 text-amber-300 font-bold text-xs font-mono-tabular flex items-center gap-1.5 shadow">
                <Coins className="w-3.5 h-3.5 text-amber-400" />
                <span>{coins.toLocaleString('id-ID')}</span>
              </div>
            )}

            <div className="px-3.5 py-1.5 rounded-full bg-[#111827] border border-slate-700/80 text-amber-300 font-bold text-xs font-mono-tabular flex items-center gap-1.5 shadow">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>{stars}</span>
            </div>

            <button
              type="button"
              onClick={() => setShowGearModal(true)}
              className="px-3 py-1.5 rounded-full bg-[#111827] hover:bg-slate-800 border border-slate-700/80 text-slate-200 flex items-center gap-1.5 shadow cursor-pointer transition-colors"
              aria-label="Pengaturan & Dev Tool"
              title="Pengaturan & Dev Tool"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </header>
      )}

      {/* MAIN STAGE AREA */}
      <div className="relative z-10 flex-1 min-h-0 flex flex-col overflow-hidden">
        <AnimatePresence mode="wait">
          {/* TAB 1: PULLED-BACK OFFICE CORKBOARD */}
          {activeBoardTab === 'tkp' && (
            <motion.div
              key="tab-tkp"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="relative flex-1 w-full h-full flex items-center justify-center overflow-hidden px-4 sm:px-8 py-3"
              style={{
                background:
                  'radial-gradient(circle at 50% 42%, #131b2b 0%, #090d16 58%, #04060a 100%)',
              }}
            >
              <div className="absolute inset-y-0 left-0 w-24 sm:w-36 pointer-events-none opacity-35 bg-gradient-to-r from-black/90 via-slate-900/50 to-transparent border-r border-slate-800/30" />
              <div className="absolute inset-y-0 right-0 w-24 sm:w-36 pointer-events-none opacity-35 bg-gradient-to-l from-black/90 via-slate-900/50 to-transparent border-l border-slate-800/30" />

              <motion.div
                animate={
                  zoomedTkpId !== null
                    ? { scale: 2.85, opacity: 0, filter: 'blur(3px)' }
                    : { scale: 1, opacity: 1, filter: 'blur(0px)' }
                }
                transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  transformOrigin:
                    zoomedTkpId === 'tkp-3'
                      ? '74% 62%'
                      : zoomedTkpId === 'tkp-2'
                      ? '74% 25%'
                      : '24% 25%',
                }}
                className="relative w-[86%] sm:w-[80%] max-w-4xl aspect-video rounded-md border-[5px] border-[#3a2414] shadow-[0_28px_80px_rgba(0,0,0,0.95)] overflow-hidden bg-[#1b120b]"
              >
                <img
                  src={BOARD_OFFICE_BG}
                  alt="Papan Penyelidikan Detektif"
                  referrerPolicy="no-referrer"
                  draggable={false}
                  className="w-full h-full object-cover"
                />

                {/* Case 1 Polaroids & Red Strings (Cleared completely once Case 2 board opens) */}
                {activeCaseNumber === 1 ? (
                  <>
                {/* Red strings (Benang Merah) linking TKP 1 -> Evidence -> Victim -> TKP 2 -> TKP 3 */}
                <svg
                  viewBox="0 0 1000 562"
                  className="absolute inset-0 w-full h-full pointer-events-none z-[5]"
                  preserveAspectRatio="none"
                >
                  {/* TKP 1 to Evidence clues nearby */}
                  {tkp1CollectedEvidenceList.map((ev, idx) => {
                    const spot = evidenceSurroundingSpots[idx];
                    if (!spot) return null;
                    const midX = (242 + spot.x2) / 2;
                    const midY = (118 + spot.y2) / 2 + 12;
                    const d = `M 242 118 Q ${midX} ${midY} ${spot.x2} ${spot.y2}`;
                    return (
                      <g key={`str-${ev.id}`} opacity={hoveredPolaroidId ? 0.55 : 0.92}>
                        <path
                          d={d}
                          fill="none"
                          stroke="rgba(0,0,0,0.45)"
                          strokeWidth="3.2"
                          strokeLinecap="round"
                        />
                        <path
                          d={d}
                          fill="none"
                          stroke="#ef4444"
                          strokeWidth="1.9"
                          strokeLinecap="round"
                        />
                      </g>
                    );
                  })}

                  {/* TKP 2 to Evidence clues nearby (Koper & Robekkan Kertas) */}
                  {tkp2Unlocked &&
                    tkp2CollectedEvidenceList.map((ev, idx) => {
                      const spot = tkp2EvidenceSpots[idx];
                      if (!spot) return null;
                      const midX = (730 + spot.x2) / 2;
                      const midY = (124 + spot.y2) / 2 + 10;
                      const d = `M 730 124 Q ${midX} ${midY} ${spot.x2} ${spot.y2}`;
                      return (
                        <g key={`str-tkp2-${ev.id}`} opacity={hoveredPolaroidId ? 0.55 : 0.92}>
                          <path
                            d={d}
                            fill="none"
                            stroke="rgba(0,0,0,0.45)"
                            strokeWidth="3.2"
                            strokeLinecap="round"
                          />
                          <path
                            d={d}
                            fill="none"
                            stroke="#ef4444"
                            strokeWidth="1.9"
                            strokeLinecap="round"
                          />
                        </g>
                      );
                    })}

                  {/* TKP 1 -> Center Victim Polaroid (once Bambang is identified via autopsy) */}
                  {victimIdentified && (
                    <g opacity={hoveredPolaroidId ? 0.55 : 0.92}>
                      <path
                        d="M 242 118 Q 371 196 500 205"
                        fill="none"
                        stroke="rgba(0,0,0,0.45)"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 242 118 Q 371 196 500 205"
                        fill="none"
                        stroke="#dc2626"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                      />
                    </g>
                  )}

                  {/* TKP 1 -> TKP 2 and Victim -> TKP 2 (once TKP 2 is unlocked) */}
                  {tkp2Unlocked && (
                    <g opacity={hoveredPolaroidId ? 0.55 : 0.95}>
                      <path
                        d="M 242 118 Q 486 78 730 124"
                        fill="none"
                        stroke="rgba(0,0,0,0.45)"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 242 118 Q 486 78 730 124"
                        fill="none"
                        stroke="#dc2626"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                      />
                      {victimIdentified && (
                        <>
                          <path
                            d="M 500 205 Q 615 192 730 124"
                            fill="none"
                            stroke="rgba(0,0,0,0.45)"
                            strokeWidth="3.2"
                            strokeLinecap="round"
                          />
                          <path
                            d="M 500 205 Q 615 192 730 124"
                            fill="none"
                            stroke="#ef4444"
                            strokeWidth="1.9"
                            strokeLinecap="round"
                          />
                        </>
                      )}
                    </g>
                  )}

                  {/* Victim & TKP 2 -> TKP 3 (Rumah Brando) */}
                  {tkp3Unlocked && (
                    <g opacity={hoveredPolaroidId ? 0.55 : 0.95}>
                      <path
                        d="M 730 124 Q 752 238 734 345"
                        fill="none"
                        stroke="rgba(0,0,0,0.45)"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 730 124 Q 752 238 734 345"
                        fill="none"
                        stroke="#dc2626"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                      />
                      {victimIdentified && (
                        <>
                          <path
                            d="M 500 205 Q 608 298 734 345"
                            fill="none"
                            stroke="rgba(0,0,0,0.45)"
                            strokeWidth="3.2"
                            strokeLinecap="round"
                          />
                          <path
                            d="M 500 205 Q 608 298 734 345"
                            fill="none"
                            stroke="#ef4444"
                            strokeWidth="1.9"
                            strokeLinecap="round"
                          />
                        </>
                      )}
                      {tkp3CollectedEvidenceList.map((ev, idx) => {
                        const spot = tkp3EvidenceSpots[idx];
                        if (!spot) return null;
                        const midX = (734 + spot.x2) / 2;
                        const midY = (345 + spot.y2) / 2 + 8;
                        const d = `M 734 345 Q ${midX} ${midY} ${spot.x2} ${spot.y2}`;
                        return (
                          <g key={`str-tkp3-${ev.id}`}>
                            <path
                              d={d}
                              fill="none"
                              stroke="rgba(0,0,0,0.45)"
                              strokeWidth="3.2"
                              strokeLinecap="round"
                            />
                            <path
                              d={d}
                              fill="none"
                              stroke="#ef4444"
                              strokeWidth="1.9"
                              strokeLinecap="round"
                            />
                          </g>
                        );
                      })}
                    </g>
                  )}
                </svg>

                {/* TKP 1 POLAROID */}
                <motion.button
                  type="button"
                  onClick={() => {
                    setHoveredPolaroidId(null);
                    setZoomedTkpId('tkp-1');
                  }}
                  onMouseEnter={() => setHoveredPolaroidId('tkp-1')}
                  onMouseLeave={() => setHoveredPolaroidId(null)}
                  whileTap={{ scale: 0.94 }}
                  className={`absolute left-[21.5%] top-[21%] w-[40px] sm:w-[46px] md:w-[50px] bg-[#f8fafc] p-[3px] pb-2.5 rounded-[2px] shadow-[0_12px_24px_rgba(0,0,0,0.88)] border border-slate-300 cursor-pointer group text-left transition-all duration-200 z-10 ${getPolaroidFocusClass(
                    'tkp-1'
                  )}`}
                  aria-label={`Buka detail ${CASE_DATA.scene.name}`}
                >
                  <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
                    <RedPushPin className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>

                  {tkp1HasUncollected && (
                    <span className="absolute -bottom-3.5 left-1/2 -translate-x-1/2 z-20 px-1.5 py-[1px] rounded bg-amber-500 text-slate-950 text-[7px] sm:text-[8px] font-extrabold whitespace-nowrap shadow-md animate-pulse">
                      Petunjuk Baru
                    </span>
                  )}

                  <div className="relative aspect-square w-full overflow-hidden bg-slate-900">
                    <img
                      src={SCENE_BG_TKP_A}
                      alt={CASE_DATA.scene.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-0.5 left-0.5 px-1 rounded-[2px] bg-red-600/90 text-[6px] font-extrabold text-white tracking-wider">
                      TKP
                    </span>
                  </div>

                  <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute left-1/2 -translate-x-1/2 bottom-full mb-3 px-2.5 py-1.5 rounded-lg bg-[#090f1b]/95 border border-amber-500/50 shadow-2xl whitespace-nowrap z-40">
                    <p className="text-[10px] font-extrabold text-white leading-tight">
                      {CASE_DATA.scene.name}
                    </p>
                    <p className="text-[9px] font-bold font-mono-tabular text-amber-400 flex items-center gap-1 mt-0.5">
                      <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                      <span>{tkp1Stars}/5 Bintang</span>
                    </p>
                  </div>
                </motion.button>

                {/* TKP 1 EVIDENCE CARDS */}
                {tkp1CollectedEvidenceList.map((ev, idx) => {
                  const spot = evidenceSurroundingSpots[idx];
                  if (!spot) return null;
                  const pid = `ev-${ev.id}`;
                  const st = evidenceStates[ev.id];
                  const status = st?.status;
                  const remainingMs =
                    status === 'analyzing' && st?.completesAt
                      ? Math.max(0, st.completesAt - now)
                      : 0;
                  const isResultPendingView =
                    status === 'analyzed' && !viewedEvidenceResultIds.includes(ev.id);

                  return (
                    <motion.button
                      key={ev.id}
                      type="button"
                      initial={{ opacity: 0, scale: 0.6 }}
                      animate={{ opacity: 1, scale: 1 }}
                      onClick={() => {
                        setHoveredPolaroidId(null);
                        openEvidenceInLab(ev.id);
                      }}
                      onMouseEnter={() => setHoveredPolaroidId(pid)}
                      onMouseLeave={() => setHoveredPolaroidId(null)}
                      style={{ left: spot.left, top: spot.top }}
                      className={`absolute ${spot.rot} w-8 sm:w-9 bg-[#fef3c7] p-[2px] pb-1.5 rounded-[3px] shadow-lg border cursor-pointer group transition-all duration-200 z-10 ${
                        isResultPendingView
                          ? 'border-emerald-400 ring-2 ring-emerald-400/80 shadow-[0_0_14px_rgba(52,211,153,0.85)] animate-pulse'
                          : status === 'analyzed'
                          ? 'border-emerald-500/70'
                          : 'border-amber-600/70'
                      } ${getPolaroidFocusClass(pid)}`}
                      aria-label={`Periksa ${ev.name} di Lab`}
                    >
                      <span
                        className={`absolute -top-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full border shadow ${
                          status === 'analyzed'
                            ? 'bg-emerald-500 border-emerald-200'
                            : status === 'analyzing'
                            ? 'bg-sky-500 border-sky-200'
                            : 'bg-amber-500 border-amber-200'
                        }`}
                      />

                      {(status === 'collected' || isResultPendingView) && (
                        <span
                          className={`absolute -top-3.5 left-1/2 -translate-x-1/2 z-20 px-1 py-[1px] rounded text-[6px] sm:text-[7px] font-extrabold whitespace-nowrap shadow animate-pulse ${
                            isResultPendingView
                              ? 'bg-emerald-400 text-slate-950'
                              : 'bg-amber-400 text-slate-950'
                          }`}
                        >
                          {isResultPendingView ? 'Hasil!' : 'Baru'}
                        </span>
                      )}

                      <div className="aspect-square w-full bg-[#0f172a] p-1 flex items-center justify-center rounded-[2px]">
                        <SceneItemSprite spriteKey={ev.iconKey} className="w-full h-full" />
                      </div>
                      <p className="mt-[1px] text-[6px] font-extrabold text-amber-950 text-center leading-none">
                        #{idx + 1}
                      </p>

                      <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute left-1/2 -translate-x-1/2 top-full mt-2 px-2.5 py-1.5 rounded-lg bg-[#090f1b]/95 border border-slate-600 shadow-2xl whitespace-nowrap z-40 text-left">
                        <p className="text-[10px] font-extrabold text-white leading-tight">
                          {ev.name}
                        </p>
                        {status === 'collected' && (
                          <p className="text-[9px] font-semibold text-amber-300 mt-0.5">
                            Belum diperiksa · Klik ke Lab
                          </p>
                        )}
                        {status === 'analyzing' && (
                          <p className="text-[9px] font-bold font-mono-tabular text-sky-300 mt-0.5">
                            Proses Lab: {formatDurationClock(remainingMs)}
                          </p>
                        )}
                        {isResultPendingView && (
                          <p className="text-[9px] font-bold text-emerald-300 mt-0.5">
                            Selesai! Klik ke Lab untuk lihat hasil
                          </p>
                        )}
                        {status === 'analyzed' && !isResultPendingView && (
                          <p className="text-[9px] font-bold text-emerald-300 mt-0.5">
                            Sudah dianalisis
                          </p>
                        )}
                      </div>
                    </motion.button>
                  );
                })}

                {/* TKP 2 EVIDENCE CARDS (Koper & Tumpukkan Robekkan Kertas) */}
                {tkp2Unlocked &&
                  tkp2CollectedEvidenceList.map((ev, idx) => {
                    const spot = tkp2EvidenceSpots[idx];
                    if (!spot) return null;
                    const pid = `ev-${ev.id}`;
                    const st = evidenceStates[ev.id];
                    const status = st?.status;
                    const remainingMs =
                      status === 'analyzing' && st?.completesAt
                        ? Math.max(0, st.completesAt - now)
                        : 0;
                    const isResultPendingView =
                      status === 'analyzed' && !viewedEvidenceResultIds.includes(ev.id);

                    return (
                      <motion.button
                        key={ev.id}
                        type="button"
                        initial={{ opacity: 0, scale: 0.6 }}
                        animate={{ opacity: 1, scale: 1 }}
                        onClick={() => {
                          setHoveredPolaroidId(null);
                          openEvidenceInLab(ev.id);
                        }}
                        onMouseEnter={() => setHoveredPolaroidId(pid)}
                        onMouseLeave={() => setHoveredPolaroidId(null)}
                        style={{ left: spot.left, top: spot.top }}
                        className={`absolute ${spot.rot} w-8 sm:w-9 bg-[#fef3c7] p-[2px] pb-1.5 rounded-[3px] shadow-lg border cursor-pointer group transition-all duration-200 z-10 ${
                          isResultPendingView
                            ? 'border-emerald-400 ring-2 ring-emerald-400/80 shadow-[0_0_14px_rgba(52,211,153,0.85)] animate-pulse'
                            : status === 'analyzed'
                            ? 'border-emerald-500/70'
                            : 'border-amber-600/70'
                        } ${getPolaroidFocusClass(pid)}`}
                        aria-label={`Periksa ${ev.name} di Lab`}
                      >
                        <span
                          className={`absolute -top-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full border shadow ${
                            status === 'analyzed'
                              ? 'bg-emerald-500 border-emerald-200'
                              : status === 'analyzing'
                              ? 'bg-sky-500 border-sky-200'
                              : 'bg-amber-500 border-amber-200'
                          }`}
                        />

                        {(status === 'collected' || isResultPendingView) && (
                          <span
                            className={`absolute -top-3.5 left-1/2 -translate-x-1/2 z-20 px-1 py-[1px] rounded text-[6px] sm:text-[7px] font-extrabold whitespace-nowrap shadow animate-pulse ${
                              isResultPendingView
                                ? 'bg-emerald-400 text-slate-950'
                                : 'bg-amber-400 text-slate-950'
                            }`}
                          >
                            {isResultPendingView ? 'Hasil!' : 'Baru'}
                          </span>
                        )}

                        <div className="aspect-square w-full bg-[#0f172a] p-1 flex items-center justify-center rounded-[2px]">
                          <SceneItemSprite spriteKey={ev.iconKey} className="w-full h-full" />
                        </div>
                        <p className="mt-[1px] text-[6px] font-extrabold text-amber-950 text-center leading-none">
                          #{tkp1CollectedEvidenceList.length + idx + 1}
                        </p>

                        <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute left-1/2 -translate-x-1/2 top-full mt-2 px-2.5 py-1.5 rounded-lg bg-[#090f1b]/95 border border-slate-600 shadow-2xl whitespace-nowrap z-40 text-left">
                          <p className="text-[10px] font-extrabold text-white leading-tight">
                            {ev.name}
                          </p>
                          {status === 'collected' && (
                            <p className="text-[9px] font-semibold text-amber-300 mt-0.5">
                              Belum diperiksa · Klik ke Lab
                            </p>
                          )}
                          {status === 'analyzing' && (
                            <p className="text-[9px] font-bold font-mono-tabular text-sky-300 mt-0.5">
                              Proses Lab: {formatDurationClock(remainingMs)}
                            </p>
                          )}
                          {isResultPendingView && (
                            <p className="text-[9px] font-bold text-emerald-300 mt-0.5">
                              Selesai! Klik ke Lab untuk lihat hasil
                            </p>
                          )}
                          {status === 'analyzed' && !isResultPendingView && (
                            <p className="text-[9px] font-bold text-emerald-300 mt-0.5">
                              Sudah dianalisis
                            </p>
                          )}
                        </div>
                      </motion.button>
                    );
                  })}

                {/* CENTER VICTIM POLAROID ON CORKBOARD (Revealed ONLY after autopsy succeeds) */}
                {victimIdentified && (
                  <motion.button
                    type="button"
                    initial={{ opacity: 0, scale: 0.65 }}
                    animate={{ opacity: 1, scale: 1 }}
                    whileTap={{ scale: 0.94 }}
                    onClick={() => {
                      setHoveredPolaroidId(null);
                      setShowVictimModal(true);
                    }}
                    onMouseEnter={() => setHoveredPolaroidId('victim-bambang')}
                    onMouseLeave={() => setHoveredPolaroidId(null)}
                    className={`absolute left-1/2 top-[43%] -translate-x-1/2 -translate-y-1/2 w-[50px] sm:w-[58px] md:w-[64px] bg-[#f8fafc] p-[3px] pb-2 rounded-[2px] shadow-[0_14px_28px_rgba(0,0,0,0.9)] border border-slate-300 group transition-all duration-200 z-10 cursor-pointer text-left ${getPolaroidFocusClass(
                      'victim-bambang'
                    )}`}
                    aria-label="Lihat detail korban"
                  >
                    <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
                      <RedPushPin className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                    <div className="aspect-square w-full overflow-hidden bg-slate-900">
                      <img
                        src={VICTIM_BAMBANG_PORTRAIT}
                        alt="Bambang"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <p className="mt-0.5 text-[7px] sm:text-[8px] font-extrabold text-rose-700 text-center leading-tight truncate">
                      Bambang
                    </p>

                    <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute left-1/2 -translate-x-1/2 bottom-full mb-3 px-2.5 py-1.5 rounded-lg bg-[#090f1b]/95 border border-rose-500/50 shadow-2xl whitespace-nowrap z-40">
                      <p className="text-[10px] font-extrabold text-white leading-tight">
                        Korban: Bambang
                      </p>
                      <p className="text-[9px] text-rose-300 mt-0.5">
                        Klik untuk lihat ringkasan kasus
                      </p>
                    </div>
                  </motion.button>
                )}

                {tkp2Unlocked && (
                  <motion.button
                    type="button"
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    whileTap={{ scale: 0.94 }}
                    onMouseEnter={() => setHoveredPolaroidId('tkp-2')}
                    onMouseLeave={() => setHoveredPolaroidId(null)}
                    onClick={() => {
                      setHoveredPolaroidId(null);
                      setZoomedTkpId('tkp-2');
                    }}
                    className={`absolute right-[24%] top-[22%] w-[42px] sm:w-[48px] md:w-[52px] bg-[#f8fafc] p-[3px] pb-2 rounded-[2px] shadow-[0_12px_24px_rgba(0,0,0,0.88)] rotate-3 border border-slate-300 cursor-pointer z-10 transition-all duration-200 group text-left ${getPolaroidFocusClass(
                      'tkp-2'
                    )}`}
                    aria-label="Buka detail TKP 2: Lahan Sawit"
                  >
                    <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
                      <RedPushPin className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>

                    {tkp2HasUncollected && (
                      <span className="absolute -bottom-3.5 left-1/2 -translate-x-1/2 z-20 px-1.5 py-[1px] rounded bg-amber-500 text-slate-950 text-[7px] sm:text-[8px] font-extrabold whitespace-nowrap shadow-md animate-pulse">
                        Petunjuk Baru
                      </span>
                    )}

                    <div className="relative aspect-square w-full overflow-hidden bg-slate-900">
                      <img
                        src={SCENE_BG_TKP_B}
                        alt="Lahan Sawit"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-0.5 left-0.5 px-1 rounded-[2px] bg-red-600/90 text-[6px] font-extrabold text-white tracking-wider">
                        TKP 2
                      </span>
                    </div>

                    <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute left-1/2 -translate-x-1/2 bottom-full mb-3 px-2.5 py-1.5 rounded-lg bg-[#090f1b]/95 border border-emerald-500/50 shadow-2xl whitespace-nowrap z-40">
                      <p className="text-[10px] font-extrabold text-white leading-tight">
                        Lahan Sawit
                      </p>
                      <p className="text-[9px] font-bold font-mono-tabular text-amber-400 flex items-center gap-1 mt-0.5">
                        <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                        <span>{tkp2Stars}/5 Bintang</span>
                      </p>
                    </div>
                  </motion.button>
                )}

                {tkp3Unlocked && (
                  <motion.button
                    type="button"
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    whileTap={{ scale: 0.94 }}
                    onMouseEnter={() => setHoveredPolaroidId('tkp-3')}
                    onMouseLeave={() => setHoveredPolaroidId(null)}
                    onClick={() => {
                      setHoveredPolaroidId(null);
                      setZoomedTkpId('tkp-3');
                    }}
                    className={`absolute right-[23.5%] top-[56%] w-[42px] sm:w-[48px] md:w-[52px] bg-[#f8fafc] p-[3px] pb-2 rounded-[2px] shadow-[0_12px_24px_rgba(0,0,0,0.88)] -rotate-2 border border-slate-300 cursor-pointer z-10 transition-all duration-200 group text-left ${getPolaroidFocusClass(
                      'tkp-3'
                    )}`}
                    aria-label="Buka detail TKP 3: Rumah Brando"
                  >
                    <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
                      <RedPushPin className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>

                    {tkp3HasUncollected ? (
                      <span className="absolute -bottom-3.5 left-1/2 -translate-x-1/2 z-20 px-1.5 py-[1px] rounded bg-amber-500 text-slate-950 text-[7px] sm:text-[8px] font-extrabold whitespace-nowrap shadow-md animate-pulse">
                        Petunjuk Baru
                      </span>
                    ) : (
                      tkp3BestScore === 0 && (
                        <span className="absolute -bottom-3.5 left-1/2 -translate-x-1/2 z-20 px-1.5 py-[1px] rounded bg-emerald-400 text-slate-950 text-[7px] sm:text-[8px] font-extrabold whitespace-nowrap shadow-md">
                          TKP Baru
                        </span>
                      )
                    )}

                    <div className="relative aspect-square w-full overflow-hidden bg-slate-900">
                      <img
                        src={SCENE_BG_TKP_C}
                        alt="Rumah Brando"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-0.5 left-0.5 px-1 rounded-[2px] bg-red-600/90 text-[6px] font-extrabold text-white tracking-wider">
                        TKP 3
                      </span>
                    </div>

                    <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute left-1/2 -translate-x-1/2 bottom-full mb-3 px-2.5 py-1.5 rounded-lg bg-[#090f1b]/95 border border-emerald-500/50 shadow-2xl whitespace-nowrap z-40">
                      <p className="text-[10px] font-extrabold text-white leading-tight">
                        Rumah Brando
                      </p>
                      <p className="text-[9px] font-bold font-mono-tabular text-amber-400 flex items-center gap-1 mt-0.5">
                        <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                        <span>{tkp3Stars}/5 Bintang</span>
                      </p>
                    </div>
                  </motion.button>
                )}

                {/* TKP 3 EVIDENCE CARDS (Tongkat Bisbol) */}
                {tkp3Unlocked &&
                  tkp3CollectedEvidenceList.map((ev, idx) => {
                    const spot = tkp3EvidenceSpots[idx];
                    if (!spot) return null;
                    const pid = `ev-${ev.id}`;
                    const st = evidenceStates[ev.id];
                    const status = st?.status;
                    const remainingMs =
                      status === 'analyzing' && st?.completesAt
                        ? Math.max(0, st.completesAt - now)
                        : 0;
                    const isResultPendingView =
                      status === 'analyzed' && !viewedEvidenceResultIds.includes(ev.id);

                    return (
                      <motion.button
                        key={ev.id}
                        type="button"
                        initial={{ opacity: 0, scale: 0.6 }}
                        animate={{ opacity: 1, scale: 1 }}
                        onClick={() => {
                          setHoveredPolaroidId(null);
                          openEvidenceInLab(ev.id);
                        }}
                        onMouseEnter={() => setHoveredPolaroidId(pid)}
                        onMouseLeave={() => setHoveredPolaroidId(null)}
                        style={{ left: spot.left, top: spot.top }}
                        className={`absolute ${spot.rot} w-8 sm:w-9 bg-[#fef3c7] p-[2px] pb-1.5 rounded-[3px] shadow-lg border cursor-pointer group transition-all duration-200 z-10 ${
                          isResultPendingView
                            ? 'border-emerald-400 ring-2 ring-emerald-400/80 shadow-[0_0_14px_rgba(52,211,153,0.85)] animate-pulse'
                            : status === 'analyzed'
                            ? 'border-emerald-500/70'
                            : 'border-amber-600/70'
                        } ${getPolaroidFocusClass(pid)}`}
                        aria-label={`Periksa ${ev.name} di Lab`}
                      >
                        <span
                          className={`absolute -top-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full border shadow ${
                            status === 'analyzed'
                              ? 'bg-emerald-500 border-emerald-200'
                              : status === 'analyzing'
                              ? 'bg-sky-500 border-sky-200'
                              : 'bg-amber-500 border-amber-200'
                          }`}
                        />

                        {(status === 'collected' || isResultPendingView) && (
                          <span
                            className={`absolute -top-3.5 left-1/2 -translate-x-1/2 z-20 px-1 py-[1px] rounded text-[6px] sm:text-[7px] font-extrabold whitespace-nowrap shadow animate-pulse ${
                              isResultPendingView
                                ? 'bg-emerald-400 text-slate-950'
                                : 'bg-amber-400 text-slate-950'
                            }`}
                          >
                            {isResultPendingView ? 'Hasil!' : 'Baru'}
                          </span>
                        )}

                        <div className="aspect-square w-full bg-[#0f172a] p-1 flex items-center justify-center rounded-[2px]">
                          <SceneItemSprite spriteKey={ev.iconKey} className="w-full h-full" />
                        </div>
                        <p className="mt-[1px] text-[6px] font-extrabold text-amber-950 text-center leading-none">
                          #
                          {tkp1CollectedEvidenceList.length +
                            tkp2CollectedEvidenceList.length +
                            idx +
                            1}
                        </p>

                        <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute left-1/2 -translate-x-1/2 top-full mt-2 px-2.5 py-1.5 rounded-lg bg-[#090f1b]/95 border border-slate-600 shadow-2xl whitespace-nowrap z-40 text-left">
                          <p className="text-[10px] font-extrabold text-white leading-tight">
                            {ev.name}
                          </p>
                          {status === 'collected' && (
                            <p className="text-[9px] font-semibold text-amber-300 mt-0.5">
                              Belum diperiksa · Klik ke Lab
                            </p>
                          )}
                          {status === 'analyzing' && (
                            <p className="text-[9px] font-bold font-mono-tabular text-sky-300 mt-0.5">
                              Proses Lab: {formatDurationClock(remainingMs)}
                            </p>
                          )}
                          {isResultPendingView && (
                            <p className="text-[9px] font-bold text-emerald-300 mt-0.5">
                              Selesai! Klik ke Lab untuk lihat hasil
                            </p>
                          )}
                          {status === 'analyzed' && !isResultPendingView && (
                            <p className="text-[9px] font-bold text-emerald-300 mt-0.5">
                              Sudah dianalisis
                            </p>
                          )}
                        </div>
                      </motion.button>
                    );
                  })}

                  </>
                ) : (
                  <div className="absolute inset-0 z-10 flex items-center justify-center p-6 pointer-events-none">
                    <div className="px-6 py-4 rounded-xl bg-[#090f1c]/90 border border-amber-500/45 shadow-[0_18px_45px_rgba(0,0,0,0.85)] text-center max-w-xs space-y-1.5 backdrop-blur-sm">
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-amber-400">
                        Kasus 2
                      </p>
                      <h3 className="font-display text-lg font-extrabold text-white">
                        Papan Penyelidikan Kosong
                      </h3>
                      <p className="text-[11px] text-slate-300 leading-relaxed">
                        Berkas & polaroid Kasus 2 akan segera datang.
                      </p>
                    </div>
                  </div>
                )}

                {/* CASE NAVIGATION BUTTONS (Bottom-center of board; ONLY shown after current case is completed) */}
                {chapterOneCompleted && (
                  <div className="absolute bottom-2.5 sm:bottom-3.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2.5">
                    {activeCaseNumber === 2 ? (
                      <button
                        type="button"
                        onClick={() => switchBoardCase(1)}
                        className="px-4 sm:px-5 py-2 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-extrabold text-xs tracking-wide shadow-[0_8px_22px_rgba(249,115,22,0.45)] flex items-center gap-1.5 transition-all hover:scale-105 active:scale-95 cursor-pointer whitespace-nowrap"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Kasus Sebelumnya</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          if (case2Unlocked) {
                            switchBoardCase(2);
                            setShowCase2ComingSoonModal(true);
                          } else {
                            setShowCase2UnlockModal(true);
                          }
                        }}
                        className="px-5 sm:px-6 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-extrabold text-xs tracking-wide shadow-[0_10px_26px_rgba(249,115,22,0.5)] flex items-center gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer whitespace-nowrap"
                      >
                        <span>Kasus Berikutnya</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}
              </motion.div>
            </motion.div>
          )}

          {/* TAB 2: TERSANGKA — CALIBRATED POLICE LINEUP + ZOOM/FADE DETAIL VIEW */}
          {activeBoardTab === 'suspects' && (
            <SuspectsPanel
              discoveredSuspects={discoveredSuspects}
              discoveredTraits={discoveredTraits}
              selectedSuspectId={selectedSuspectId}
              setSelectedSuspectId={setSelectedSuspectId}
              talkedSuspectIds={talkedSuspectIds}
              talkedPhase2SuspectIds={talkedPhase2SuspectIds}
              kangOwiPhase2Unlocked={kangOwiPhase2Unlocked}
              brandoPhase2Unlocked={brandoPhase2Unlocked}
              capturedSuspectId={capturedSuspectId}
              brandoFollowupCompleted={brandoFollowupCompleted}
              smokerClueUnlocked={smokerClueUnlocked}
              brandoPhase2Completed={brandoPhase2Completed}
              captureSessionReady={captureSessionReady}
              stars={stars}
              renderTraitIcon={renderTraitIcon}
              onStartInterrogation={(suspectId, isReplay, phase) => {
                if (!isReplay) {
                  const res =
                    phase === 2
                      ? interrogateSuspectPhase2(suspectId)
                      : interrogateSuspect(suspectId);
                  if (!res.ok) return;
                }
                setInterrogateTypedCount(0);
                setActiveInterrogation({
                  suspectId,
                  phase,
                  dialogIdx: 0,
                });
              }}
              onCaptureSuspect={(suspectId) => {
                const res = captureSuspect(suspectId);
                if (res.ok && res.isCorrect !== undefined) {
                  setCaptureFeedback({
                    suspectId,
                    isCorrect: res.isCorrect,
                  });
                }
              }}
            />
          )}

          {/* TAB 3: BARANG BUKTI (Centered Horizontal Scrollable List, Photo + Name only, Empty Desc until Lab) */}
          {activeBoardTab === 'evidence' && (
            <motion.div
              key="tab-evidence"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 mx-4 sm:mx-6 my-2 rounded-xl border border-slate-800 bg-[#0d1422]/95 p-6 overflow-hidden flex flex-col items-center justify-center"
            >
              {collectedEvidenceList.length === 0 ? (
                <div className="text-center max-w-sm mx-auto space-y-2.5">
                  <Briefcase className="w-10 h-10 text-slate-600 mx-auto" />
                  <h3 className="font-display text-lg font-bold text-slate-200">
                    Barang Bukti Masih Kosong
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Belum ada barang bukti yang ditemukan. Mulai penyelidikan di TKP terlebih dahulu.
                  </p>
                </div>
              ) : (
                <div className="w-full max-w-4xl flex flex-col items-center gap-5">
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-50 text-center">
                    Barang Bukti
                  </h3>

                  <div className="w-full overflow-x-auto custom-scroll pb-2">
                    <div className="flex items-stretch justify-center gap-5 min-w-max mx-auto px-2">
                      {collectedEvidenceList.map((ev) => {
                        const st = evidenceStates[ev.id]?.status;
                        const clue = CASE_DATA.clues.find((c) => c.id === ev.clueId);

                        return (
                          <div
                            key={ev.id}
                            className="w-60 shrink-0 p-4 rounded-2xl bg-[#111a2d] border border-slate-700/80 shadow-xl flex flex-col items-center justify-between gap-4 text-center"
                          >
                            <div className="w-full flex flex-col items-center gap-3">
                              <div className="relative w-24 h-24 p-3 rounded-2xl bg-[#080d16] border border-slate-700 flex items-center justify-center">
                                <SceneItemSprite
                                  spriteKey={ev.iconKey}
                                  className="w-full h-full"
                                />
                                {st === 'collected' && (
                                  <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-rose-500 border border-white animate-pulse" />
                                )}
                              </div>

                              <h4 className="text-sm font-bold text-slate-100 leading-snug">
                                {ev.name}
                              </h4>
                            </div>

                            {/* Description prompt before Lab analysis; reveals Lab summary once analyzed */}
                            <div className="w-full min-h-[54px] flex items-center justify-center px-2">
                              {st === 'analyzed' && clue ? (
                                <p className="text-xs text-emerald-300 leading-relaxed">
                                  {clue.summary}
                                </p>
                              ) : (
                                <p className="text-xs text-slate-400 italic leading-relaxed">
                                  Deskripsi belum diketahui, periksa sekarang.
                                </p>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => openEvidenceInLab(ev.id)}
                              className="w-full py-2.5 rounded-xl text-xs font-extrabold cursor-pointer transition-colors bg-orange-500 hover:bg-orange-400 text-slate-950 shadow-[0_6px_18px_rgba(249,115,22,0.3)]"
                            >
                              {st === 'analyzed' ? 'Lihat di Lab' : 'Periksa di Lab'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* TAB 4: LAB (Left = PURE Character Photo Only; Right = List + Detail Button after analysis) */}
          {activeBoardTab === 'lab' && (
            <motion.div
              key="tab-lab"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 mx-4 sm:mx-6 my-2 rounded-xl border border-slate-800 bg-[#0d1422]/95 p-5 overflow-hidden grid grid-cols-1 md:grid-cols-12 gap-5"
            >
              {/* Left Section: LITERALLY ONLY Examiner Cutout Portrait */}
              <div className="md:col-span-5 flex items-end justify-center overflow-hidden">
                <img
                  src={CHARACTER_PORTRAITS[activeSpecialist.id]}
                  alt={activeSpecialist.name}
                  referrerPolicy="no-referrer"
                  style={LAB_PORTRAIT_MASK}
                  className="w-full max-w-[300px] h-full max-h-[380px] object-cover object-top drop-shadow-[0_18px_36px_rgba(0,0,0,0.85)]"
                />
              </div>

              {/* Right Section: Queue */}
              <div className="md:col-span-7 flex flex-col min-h-0 gap-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2.5 gap-3">
                  <h4 className="font-display text-lg font-bold text-slate-100">
                    Daftar Pengolahan Lab
                  </h4>
                  <div className="flex items-center gap-3">
                    {allCluesUnlocked && (
                      <button
                        type="button"
                        onClick={unlockSuspectsAndView}
                        className="px-3.5 py-1.5 rounded-lg bg-orange-500 hover:bg-orange-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <span>Buka Daftar Tersangka</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <span className="text-xs font-mono-tabular text-slate-400">
                      {collectedEvidenceList.length} item
                    </span>
                  </div>
                </div>

                {collectedEvidenceList.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center p-6 rounded-xl border border-dashed border-slate-800 bg-[#090f1b]/60">
                    <Microscope className="w-8 h-8 text-slate-600 mb-2" />
                    <p className="text-sm font-medium text-slate-300">
                      Daftar Pengolahan Kosong
                    </p>
                    <p className="text-xs text-slate-500 mt-1 max-w-xs">
                      Belum ada barang bukti yang bisa diolah. Temukan bukti di TKP terlebih dahulu.
                    </p>
                  </div>
                ) : (
                  <div className="flex-1 overflow-y-auto custom-scroll space-y-3 pr-1">
                    {collectedEvidenceList.map((ev) => {
                      const st = evidenceStates[ev.id];
                      const clue = CASE_DATA.clues.find((c) => c.id === ev.clueId);
                      const isSelected = activeLabEvidence?.id === ev.id;
                      const isAnalyzing = st?.status === 'analyzing';
                      const progressRatio =
                        isAnalyzing && st.startedAt && st.completesAt
                          ? Math.min(
                              1,
                              Math.max(0, (now - st.startedAt) / GAME_CONFIG.analysisMs)
                            )
                          : 0;
                      const remainingMs =
                        isAnalyzing && st.completesAt
                          ? Math.max(0, st.completesAt - now)
                          : 0;
                      const canPay = st?.status === 'collected' && stars >= ev.starCost;

                      const evNeedsAction =
                        st?.status === 'collected' ||
                        (st?.status === 'analyzed' &&
                          !viewedEvidenceResultIds.includes(ev.id));

                      return (
                        <div
                          key={ev.id}
                          onClick={() => setSelectedEvidenceId(ev.id)}
                          className={`relative p-3.5 rounded-xl border transition-colors cursor-pointer space-y-2.5 ${
                            isSelected
                              ? 'bg-[#131e33] border-amber-500/60'
                              : 'bg-[#090f1b] border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="relative w-11 h-11 p-1.5 rounded-lg bg-[#080d16] border border-slate-700 shrink-0">
                                <SceneItemSprite
                                  spriteKey={ev.iconKey}
                                  className="w-full h-full"
                                />
                                {evNeedsAction && (
                                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-rose-500 border border-white animate-pulse" />
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-bold text-slate-100 truncate">
                                  {ev.name}
                                </p>
                                <p className="text-[11px] text-amber-400 truncate">
                                  {ev.labRouteName}
                                </p>
                              </div>
                            </div>

                            {st?.status === 'collected' && (
                              <button
                                type="button"
                                disabled={!canPay}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedEvidenceId(ev.id);
                                  beginEvidenceAnalysis(ev.id);
                                }}
                                className={`px-3.5 py-2 rounded-lg text-xs font-extrabold shrink-0 transition-colors ${
                                  canPay
                                    ? 'bg-orange-500 hover:bg-orange-400 text-slate-950 cursor-pointer'
                                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                }`}
                              >
                                Periksa ({ev.starCost}★)
                              </button>
                            )}

                            {st?.status === 'analyzed' && (() => {
                              const hasResultSeq = Boolean(CASE_DATA.evidenceResults[ev.id]);
                              const hasViewedResult = viewedEvidenceResultIds.includes(ev.id);

                              if (hasResultSeq && !hasViewedResult) {
                                return (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      startEvidenceResultFlow(ev.id);
                                    }}
                                    className="px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-400 text-slate-950 text-xs font-extrabold shrink-0 cursor-pointer flex items-center gap-1.5 shadow-[0_0_16px_rgba(249,115,22,0.55)] animate-pulse"
                                  >
                                    <FileSearch className="w-3.5 h-3.5" />
                                    <span>Lihat Hasil</span>
                                  </button>
                                );
                              }

                              return (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedEvidenceId(ev.id);
                                    setDetailModalEvidenceId(ev.id);
                                  }}
                                  className="px-3.5 py-2 rounded-lg bg-orange-500 hover:bg-orange-400 text-slate-950 text-xs font-extrabold shrink-0 cursor-pointer flex items-center gap-1.5 transition-colors"
                                >
                                  <FileSearch className="w-3.5 h-3.5" />
                                  <span>Detail</span>
                                </button>
                              );
                            })()}
                          </div>

                          {isAnalyzing && (
                            <div className="space-y-1">
                              <div className="flex items-center justify-between text-xs text-sky-300">
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3.5 h-3.5" />
                                  Menganalisis... ({formatDurationClock(remainingMs)})
                                </span>
                                <span className="font-mono-tabular">
                                  {Math.round(progressRatio * 100)}%
                                </span>
                              </div>
                              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                                <div
                                  className="h-full bg-sky-400"
                                  style={{ width: `${Math.round(progressRatio * 100)}%` }}
                                />
                              </div>
                            </div>
                          )}

                          {st?.status === 'analyzed' &&
                            clue &&
                            viewedEvidenceResultIds.includes(ev.id) && (
                              <div className="p-2.5 rounded-lg bg-emerald-950/40 border border-emerald-800/70">
                                <p className="text-xs font-bold text-emerald-300">{clue.title}</p>
                              </div>
                            )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* DARK MODE BOTTOM BAR */}
      {zoomedTkpId === null && (
        <footer className="relative z-20 shrink-0 px-4 sm:px-6 py-2.5 bg-[#070b13]/95 border-t border-slate-800/80 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={returnToOpeningMenu}
            className="px-4 py-2 rounded-full bg-[#111827] hover:bg-slate-800 border border-slate-700/80 text-slate-200 font-semibold text-xs flex items-center gap-1.5 shadow cursor-pointer transition-colors"
          >
            <Home className="w-3.5 h-3.5 text-slate-400" />
            <span>Menu utama</span>
          </button>

          <nav className="flex items-center gap-1.5 p-1 rounded-2xl bg-[#0d1424] border border-slate-700/80 shadow-lg">
            {tabs.map((tab) => {
              const active = activeBoardTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    if (tab.id !== 'suspects') setSelectedSuspectId(null);
                    setBoardTab(tab.id);
                  }}
                  className={`relative px-4 sm:px-6 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-orange-500 text-slate-950 shadow'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  {tab.hasRedDot && (
                    <span
                      className="w-2.5 h-2.5 rounded-full bg-rose-500 border border-white shadow-[0_0_8px_rgba(244,63,94,0.9)] animate-pulse"
                      aria-label="Ada pembaruan atau tugas belum selesai"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setShowBuyEnergyModal(true)}
            className="px-4 py-2 rounded-full bg-[#111827] hover:bg-slate-800 border border-slate-700/80 text-amber-300 font-semibold text-xs flex items-center gap-1.5 shadow cursor-pointer transition-colors"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-amber-400" />
            <span>Beli Energi</span>
          </button>
        </footer>
      )}

      {/* FRAME 2: SMART ANIMATE WRAP ZOOM-IN DETAIL TKP WITH 3D STACKED CARD CAROUSELS */}
      <AnimatePresence>
        {zoomedTkpId === 'tkp-1' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.72 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.78 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 z-30 flex flex-col justify-between overflow-hidden"
            style={{
              backgroundColor: '#1b1109',
              backgroundImage:
                'radial-gradient(circle at 50% 45%, rgba(69, 41, 20, 0.52) 0%, rgba(10, 8, 6, 0.96) 78%, rgba(4,4,6,1) 100%), radial-gradient(rgba(255,255,255,0.03) 1px, transparent 0)',
              backgroundSize: '100% 100%, 10px 10px',
            }}
          >
            <div className="px-5 sm:px-8 pt-4 pb-2 flex items-center justify-between gap-4 shrink-0">
              <button
                type="button"
                onClick={() => setZoomedTkpId(null)}
                className="px-5 py-2 rounded-full bg-[#111827]/95 hover:bg-slate-800 border border-slate-700/80 text-slate-100 font-semibold text-xs flex items-center gap-1.5 shadow-lg cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Kembali</span>
              </button>

              {renderEnergyBar()}
            </div>

            <div className="flex-1 min-h-0 px-6 sm:px-10 flex items-center justify-center">
              <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-12 items-center gap-6 sm:gap-9">
                {/* Left Polaroid */}
                <div className="md:col-span-5 flex items-center justify-center">
                  <motion.div
                    initial={{ scale: 0.65, y: 14 }}
                    animate={{ scale: 1, y: 0 }}
                    transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                    className="relative w-56 sm:w-64 bg-[#f8fafc] p-3 pb-10 rounded-[2px] shadow-[0_28px_65px_rgba(0,0,0,0.9)] border border-slate-300"
                  >
                    <div className="absolute -top-7 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
                      <RedPushPin className="w-14 h-14" />
                    </div>
                    <div className="aspect-square w-full overflow-hidden bg-slate-900">
                      <img
                        src={SCENE_BG_TKP_A}
                        alt={CASE_DATA.scene.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </motion.div>
                </div>

                {/* Right Details + Stacked Card Carousels */}
                <div className="md:col-span-7 flex flex-col justify-center gap-4 text-slate-50">
                  <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
                    {CASE_DATA.scene.name}
                  </h2>

                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        {tkp1StarFills.map((pct, i) => (
                          <PartialStar key={i} fillPercent={pct} className="w-7 h-7 sm:w-8 sm:h-8" />
                        ))}
                      </div>
                      <p className="text-xs font-mono-tabular font-semibold text-slate-300">
                        {tkp1CumulativeScore.toLocaleString('id-ID')} /{' '}
                        {(tkp1NextThreshold?.targetScore ?? maxThreshold).toLocaleString(
                          'id-ID'
                        )}
                      </p>
                    </div>

                    <div className="text-left sm:text-right">
                      <p className="text-[11px] font-semibold text-slate-400">
                        Skor Tertinggi
                      </p>
                      <p className="text-2xl sm:text-3xl font-extrabold font-mono-tabular text-white leading-tight">
                        {tkp1BestScore.toLocaleString('id-ID')}
                      </p>
                    </div>
                  </div>

                  {/* STACKED CARD CAROUSELS: Pilih Partner & Pilih Item */}
                  {renderTkpCarousels()}
                </div>
              </div>
            </div>

            <div className="px-6 pb-5 pt-1 flex flex-col items-center justify-center gap-1.5 shrink-0">
              {!hasEnoughEnergyTkp1 && (
                <p className="text-xs text-rose-300">
                  Energi kurang dari {tkp1EnergyCost} (tunggu {regenCountdown} detik).
                </p>
              )}
              {hasEnoughEnergyTkp1 && selectedPartnerOnCooldown && (
                <p className="text-xs text-amber-300">
                  {selectedPartner.name} sedang cooldown ({formatDurationClock(selectedPartnerCooldownMs)}). Pilih Ferdy Irwan atau tunggu selesai.
                </p>
              )}
              <button
                type="button"
                disabled={!hasEnoughEnergyTkp1 || selectedPartnerOnCooldown}
                onClick={() => {
                  const ok = launchTkpWithCountdown('tkp-1');
                  if (ok) setZoomedTkpId(null);
                }}
                className={`px-14 py-3.5 rounded-full font-extrabold text-sm tracking-wide flex items-center gap-2.5 transition-all ${
                  hasEnoughEnergyTkp1 && !selectedPartnerOnCooldown
                    ? 'bg-orange-500 hover:bg-orange-400 text-slate-950 shadow-[0_0_28px_rgba(249,115,22,0.5)] cursor-pointer hover:scale-105 active:scale-98'
                    : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                }`}
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Pergi ke TKP (-{tkp1EnergyCost} Energi)</span>
              </button>
            </div>
          </motion.div>
        )}

        {/* TKP 2 DETAIL: LAHAN SAWIT (Playable!) */}
        {zoomedTkpId === 'tkp-2' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.72 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.78 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 z-30 flex flex-col justify-between overflow-hidden"
            style={{
              backgroundColor: '#1b1109',
              backgroundImage:
                'radial-gradient(circle at 50% 45%, rgba(69, 41, 20, 0.52) 0%, rgba(10, 8, 6, 0.96) 78%, rgba(4,4,6,1) 100%), radial-gradient(rgba(255,255,255,0.03) 1px, transparent 0)',
              backgroundSize: '100% 100%, 10px 10px',
            }}
          >
            <div className="px-5 sm:px-8 pt-4 pb-2 flex items-center justify-between gap-4 shrink-0">
              <button
                type="button"
                onClick={() => setZoomedTkpId(null)}
                className="px-5 py-2 rounded-full bg-[#111827]/95 hover:bg-slate-800 border border-slate-700/80 text-slate-100 font-semibold text-xs flex items-center gap-1.5 shadow-lg cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Kembali</span>
              </button>

              {renderEnergyBar()}
            </div>

            <div className="flex-1 min-h-0 px-6 sm:px-10 flex items-center justify-center">
              <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-12 items-center gap-6 sm:gap-9">
                <div className="md:col-span-5 flex items-center justify-center">
                  <motion.div
                    initial={{ scale: 0.65, y: 14 }}
                    animate={{ scale: 1, y: 0 }}
                    transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                    className="relative w-56 sm:w-64 bg-[#f8fafc] p-3 pb-10 rounded-[2px] shadow-[0_28px_65px_rgba(0,0,0,0.9)] border border-slate-300"
                  >
                    <div className="absolute -top-7 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
                      <RedPushPin className="w-14 h-14" />
                    </div>
                    <div className="aspect-square w-full overflow-hidden bg-slate-900">
                      <img
                        src={SCENE_BG_TKP_B}
                        alt="Lahan Sawit"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </motion.div>
                </div>

                <div className="md:col-span-7 flex flex-col justify-center gap-4 text-slate-50">
                  <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
                    {CASE_DATA.scene2?.name ?? 'Lahan Sawit'}
                  </h2>

                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        {tkp2StarFills.map((pct, i) => (
                          <PartialStar key={i} fillPercent={pct} className="w-7 h-7 sm:w-8 sm:h-8" />
                        ))}
                      </div>
                      <p className="text-xs font-mono-tabular font-semibold text-slate-300">
                        {tkp2CumulativeScore.toLocaleString('id-ID')} /{' '}
                        {(tkp2NextThreshold?.targetScore ?? maxThreshold).toLocaleString(
                          'id-ID'
                        )}
                      </p>
                    </div>

                    <div className="text-left sm:text-right">
                      <p className="text-[11px] font-semibold text-slate-400">
                        Skor Tertinggi
                      </p>
                      <p className="text-2xl sm:text-3xl font-extrabold font-mono-tabular text-white leading-tight">
                        {tkp2BestScore.toLocaleString('id-ID')}
                      </p>
                    </div>
                  </div>

                  {renderTkpCarousels()}
                </div>
              </div>
            </div>

            <div className="px-6 pb-5 pt-1 flex flex-col items-center justify-center gap-1.5 shrink-0">
              {!hasEnoughEnergyTkp2 && (
                <p className="text-xs text-rose-300">
                  Energi kurang dari {tkp2EnergyCost} (tunggu {regenCountdown} detik).
                </p>
              )}
              {hasEnoughEnergyTkp2 && selectedPartnerOnCooldown && (
                <p className="text-xs text-amber-300">
                  {selectedPartner.name} sedang cooldown ({formatDurationClock(selectedPartnerCooldownMs)}). Pilih Ferdy Irwan atau tunggu selesai.
                </p>
              )}
              <button
                type="button"
                disabled={!hasEnoughEnergyTkp2 || selectedPartnerOnCooldown}
                onClick={() => {
                  const ok = launchTkpWithCountdown('tkp-2');
                  if (ok) setZoomedTkpId(null);
                }}
                className={`px-14 py-3.5 rounded-full font-extrabold text-sm tracking-wide flex items-center gap-2.5 transition-all ${
                  hasEnoughEnergyTkp2 && !selectedPartnerOnCooldown
                    ? 'bg-orange-500 hover:bg-orange-400 text-slate-950 shadow-[0_0_28px_rgba(249,115,22,0.5)] cursor-pointer hover:scale-105 active:scale-98'
                    : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                }`}
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Pergi ke Lahan Sawit (-{tkp2EnergyCost} Energi)</span>
              </button>
            </div>
          </motion.div>
        )}

        {/* TKP 3 DETAIL: RUMAH BRANDO (Playable!) */}
        {zoomedTkpId === 'tkp-3' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.72 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.78 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 z-30 flex flex-col justify-between overflow-hidden"
            style={{
              backgroundColor: '#1b1109',
              backgroundImage:
                'radial-gradient(circle at 50% 45%, rgba(69, 41, 20, 0.52) 0%, rgba(10, 8, 6, 0.96) 78%, rgba(4,4,6,1) 100%), radial-gradient(rgba(255,255,255,0.03) 1px, transparent 0)',
              backgroundSize: '100% 100%, 10px 10px',
            }}
          >
            <div className="px-5 sm:px-8 pt-4 pb-2 flex items-center justify-between gap-4 shrink-0">
              <button
                type="button"
                onClick={() => setZoomedTkpId(null)}
                className="px-5 py-2 rounded-full bg-[#111827]/95 hover:bg-slate-800 border border-slate-700/80 text-slate-100 font-semibold text-xs flex items-center gap-1.5 shadow-lg cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Kembali</span>
              </button>

              {renderEnergyBar()}
            </div>

            <div className="flex-1 min-h-0 px-6 sm:px-10 flex items-center justify-center">
              <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-12 items-center gap-6 sm:gap-9">
                <div className="md:col-span-5 flex items-center justify-center">
                  <motion.div
                    initial={{ scale: 0.65, y: 14 }}
                    animate={{ scale: 1, y: 0 }}
                    transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                    className="relative w-56 sm:w-64 bg-[#f8fafc] p-3 pb-10 rounded-[2px] shadow-[0_28px_65px_rgba(0,0,0,0.9)] border border-slate-300"
                  >
                    <div className="absolute -top-7 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
                      <RedPushPin className="w-14 h-14" />
                    </div>
                    <div className="aspect-square w-full overflow-hidden bg-slate-900">
                      <img
                        src={SCENE_BG_TKP_C}
                        alt="Rumah Brando"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </motion.div>
                </div>

                <div className="md:col-span-7 flex flex-col justify-center gap-4 text-slate-50">
                  <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
                    {CASE_DATA.scene3?.name ?? 'Rumah Brando'}
                  </h2>

                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        {tkp3StarFills.map((pct, i) => (
                          <PartialStar key={i} fillPercent={pct} className="w-7 h-7 sm:w-8 sm:h-8" />
                        ))}
                      </div>
                      <p className="text-xs font-mono-tabular font-semibold text-slate-300">
                        {tkp3CumulativeScore.toLocaleString('id-ID')} /{' '}
                        {(tkp3NextThreshold?.targetScore ?? maxThreshold).toLocaleString(
                          'id-ID'
                        )}
                      </p>
                    </div>

                    <div className="text-left sm:text-right">
                      <p className="text-[11px] font-semibold text-slate-400">
                        Skor Tertinggi
                      </p>
                      <p className="text-2xl sm:text-3xl font-extrabold font-mono-tabular text-white leading-tight">
                        {tkp3BestScore.toLocaleString('id-ID')}
                      </p>
                    </div>
                  </div>

                  {renderTkpCarousels()}
                </div>
              </div>
            </div>

            <div className="px-6 pb-5 pt-1 flex flex-col items-center justify-center gap-1.5 shrink-0">
              {!hasEnoughEnergyTkp3 && (
                <p className="text-xs text-rose-300">
                  Energi kurang dari {tkp3EnergyCost} (tunggu {regenCountdown} detik).
                </p>
              )}
              {hasEnoughEnergyTkp3 && selectedPartnerOnCooldown && (
                <p className="text-xs text-amber-300">
                  {selectedPartner.name} sedang cooldown ({formatDurationClock(selectedPartnerCooldownMs)}). Pilih Ferdy Irwan atau tunggu selesai.
                </p>
              )}
              <button
                type="button"
                disabled={!hasEnoughEnergyTkp3 || selectedPartnerOnCooldown}
                onClick={() => {
                  const ok = launchTkpWithCountdown('tkp-3');
                  if (ok) setZoomedTkpId(null);
                }}
                className={`px-14 py-3.5 rounded-full font-extrabold text-sm tracking-wide flex items-center gap-2.5 transition-all ${
                  hasEnoughEnergyTkp3 && !selectedPartnerOnCooldown
                    ? 'bg-orange-500 hover:bg-orange-400 text-slate-950 shadow-[0_0_28px_rgba(249,115,22,0.5)] cursor-pointer hover:scale-105 active:scale-98'
                    : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                }`}
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Pergi ke Rumah Brando (-{tkp3EnergyCost} Energi)</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* LAB CLUE DETAIL MODAL (Triggered by Detail button after analysis) */}
      <AnimatePresence>
        {detailEvidence && detailClue && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-40 bg-black/75 backdrop-blur-sm flex items-center justify-center p-6"
            onClick={() => setDetailModalEvidenceId(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-[#0f172a] border border-emerald-500/40 rounded-2xl p-6 shadow-2xl space-y-4 text-slate-100"
            >
              <div className="flex items-center gap-3.5 border-b border-slate-800 pb-3">
                <div className="w-12 h-12 p-1.5 rounded-xl bg-[#080d16] border border-slate-700 shrink-0">
                  <SceneItemSprite
                    spriteKey={detailEvidence.iconKey}
                    className="w-full h-full"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-emerald-400">
                    Hasil Analisis Lab
                  </p>
                  <h3 className="font-display text-lg font-bold text-white truncate">
                    {detailClue.title}
                  </h3>
                </div>
              </div>

              <p className="text-xs text-slate-200 leading-relaxed">
                {detailClue.detail}
              </p>

              <button
                type="button"
                onClick={() => setDetailModalEvidenceId(null)}
                className="w-full py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-extrabold text-xs cursor-pointer transition-colors"
              >
                Tutup
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* VICTIM DETAIL MODAL (Row 1: Korban; Row 2: Senjata Pembunuhan & Pelaku) */}
      <AnimatePresence>
        {showVictimModal && (() => {
          const capturedCulprit = capturedSuspectId
            ? CASE_DATA.suspects.find((s) => s.id === capturedSuspectId) ?? null
            : null;

          return (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-40 bg-black/80 backdrop-blur-sm flex items-center justify-center p-6"
              onClick={() => setShowVictimModal(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.94, opacity: 0 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-xl bg-[#0f172a] border border-rose-500/40 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-4 text-slate-100"
              >
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <h3 className="font-display text-lg font-extrabold text-white">
                    Ringkasan Korban & Kasus
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowVictimModal(false)}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                    aria-label="Tutup ringkasan korban"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Grid Layout: Row 1 = Korban (Photo + Desc); Row 2 = 2 Columns (Senjata Pembunuhan & Pelaku) */}
                <div className="grid grid-cols-1 gap-3.5">
                  {/* Baris 1: Section Korban */}
                  <div className="p-4 rounded-xl bg-[#090f1d] border border-slate-800 flex flex-col sm:flex-row items-center gap-4">
                    <div className="w-24 h-24 sm:w-28 sm:h-28 shrink-0 rounded-xl overflow-hidden border-2 border-rose-500/50 bg-slate-900 shadow-lg">
                      <img
                        src={VICTIM_BAMBANG_PORTRAIT}
                        alt={victimIdentified ? CASE_DATA.victim.name : 'Korban'}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div className="flex-1 text-center sm:text-left space-y-1">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-rose-400">
                        Korban
                      </p>
                      <h4 className="font-display text-xl font-extrabold text-white">
                        {victimIdentified ? CASE_DATA.victim.name : 'Belum Teridentifikasi'}
                      </h4>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {victimIdentified
                          ? `${CASE_DATA.victim.title}. Ditemukan tewas hangus di ${CASE_DATA.victim.location} (${CASE_DATA.victim.timeOfDeath}).`
                          : 'Identitas korban belum diketahui. Periksa sisa mayat di Tab Lab untuk mengungkap siapa korbannya.'}
                      </p>
                    </div>
                  </div>

                  {/* Baris 2: 2 Section (Senjata Pembunuhan & Pelaku) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {/* Senjata Pembunuhan */}
                    <div className="p-4 rounded-xl bg-[#090f1d] border border-slate-800 flex flex-col justify-between gap-2">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                        Senjata Pembunuhan
                      </p>
                      {victimIdentified ? (
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0">
                            <Hammer className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-sm font-extrabold text-white">
                              Benda Tumpul
                            </p>
                            <p className="text-[11px] text-slate-400 leading-relaxed mt-0.5">
                              Dipukul hingga tengkorak retak lalu dibakar cairan kimia.
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-500 shrink-0">
                            <Lock className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-400">
                              Belum Diketahui
                            </p>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              Periksa sisa mayat di Lab terlebih dahulu.
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Pelaku */}
                    <div className="p-4 rounded-xl bg-[#090f1d] border border-slate-800 flex flex-col justify-between gap-2">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                        Pelaku
                      </p>
                      {capturedCulprit ? (
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-xl overflow-hidden border border-emerald-500/50 bg-slate-900 shrink-0">
                            <img
                              src={SUSPECT_PORTRAITS[capturedCulprit.portraitKey]}
                              alt={capturedCulprit.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover object-top"
                            />
                          </div>
                          <div>
                            <p className="text-sm font-extrabold text-white">
                              {capturedCulprit.name}
                            </p>
                            <p className="text-[11px] text-emerald-300 leading-relaxed mt-0.5">
                              {capturedCulprit.relation} · Sudah ditangkap.
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-500 shrink-0">
                            <User className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-400">
                              Belum Tertangkap
                            </p>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              Cocokkan ciri pelaku dan tangkap di Tab Tersangka.
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>

      {/* GEAR ICON MODAL (Suara + Dev Tool) */}
      <AnimatePresence>
        {showGearModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-40 bg-black/75 backdrop-blur-sm flex items-center justify-center p-6"
            onClick={() => setShowGearModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm bg-[#0f172a] border border-slate-700 rounded-2xl p-5 shadow-2xl space-y-4 text-slate-100"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Settings className="w-4 h-4 text-amber-400" />
                  <h3 className="font-display text-lg font-bold">Pengaturan</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGearModal(false)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                  aria-label="Tutup pengaturan"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  {audioMuted ? (
                    <VolumeX className="w-5 h-5 text-rose-400" />
                  ) : (
                    <Volume2 className="w-5 h-5 text-emerald-400" />
                  )}
                  <div>
                    <p className="text-sm font-bold">Suara & Musik</p>
                    <p className="text-[11px] text-slate-400">
                      {audioMuted ? 'Suara dimatikan' : 'Suara aktif'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={toggleMute}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                    audioMuted
                      ? 'bg-rose-600 hover:bg-rose-500 text-white'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  }`}
                >
                  {audioMuted ? 'Nyalakan' : 'Matikan'}
                </button>
              </div>

              {import.meta.env.DEV && onOpenDevDrawer && (
                <div className="p-3.5 rounded-xl bg-slate-900 border border-amber-500/30 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Wrench className="w-5 h-5 text-amber-400" />
                    <div>
                      <p className="text-sm font-bold">Dev Tool</p>
                      <p className="text-[11px] text-slate-400">
                        Energi, bintang, checkpoint & editor
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowGearModal(false);
                      onOpenDevDrawer();
                    }}
                    className="px-4 py-1.5 rounded-lg bg-orange-500 hover:bg-orange-400 text-slate-950 text-xs font-extrabold cursor-pointer transition-colors"
                  >
                    Buka
                  </button>
                </div>
              )}

              <div className="empty:hidden pt-1 flex justify-end">
                <PWAInstallButton />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* BELI ENERGI MODAL: 3 Indonesian Food/Drink Options (Escalating Per-Case Coin Prices) */}
      <AnimatePresence>
        {showBuyEnergyModal && (() => {
          const purchaseCount = energyPurchaseCountsByCase[CASE_DATA.id] ?? 0;
          return (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-40 bg-black/75 backdrop-blur-sm flex items-center justify-center p-6"
              onClick={() => setShowBuyEnergyModal(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.94, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-lg bg-[#0f172a] border border-slate-700 rounded-2xl p-5 shadow-2xl space-y-4 text-slate-100"
              >
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <Zap className="w-5 h-5 text-amber-400" />
                    <h3 className="font-display text-lg font-bold">Beli Energi</h3>
                  </div>
                  <div className="flex items-center gap-3">
                    {economyUnlocked && (
                      <span className="px-2.5 py-1 rounded-full bg-slate-900 border border-amber-500/40 text-xs font-mono-tabular font-bold text-amber-300 flex items-center gap-1">
                        <Coins className="w-3.5 h-3.5 text-amber-400" />
                        {coins.toLocaleString('id-ID')}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowBuyEnergyModal(false)}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                      aria-label="Tutup toko energi"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {ENERGY_SHOP_PACKS.map((pack) => {
                    const visual = ENERGY_PACK_VISUALS[pack.id];
                    const Icon = visual.icon;
                    const price = getEscalatedEnergyPackPrice(
                      pack.basePrice,
                      purchaseCount
                    );
                    const canBuyPack =
                      economyUnlocked && !isEnergyFull && coins >= price;

                    return (
                      <div
                        key={pack.id}
                        className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-between gap-3 text-center"
                      >
                        <div className="space-y-2">
                          <div
                            className={`w-11 h-11 mx-auto rounded-xl border flex items-center justify-center ${visual.accent}`}
                          >
                            <Icon className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-sm font-extrabold text-white">{pack.name}</p>
                            <p className="text-xs font-bold font-mono-tabular text-emerald-400 mt-0.5">
                              +{pack.amount} Energi
                            </p>
                          </div>
                        </div>

                        {economyUnlocked ? (
                          <button
                            type="button"
                            disabled={!canBuyPack}
                            onClick={() => buyEnergyPackWithCoins(CASE_DATA.id, pack.id)}
                            className={`w-full py-2 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1 transition-colors ${
                              canBuyPack
                                ? 'bg-orange-500 hover:bg-orange-400 text-slate-950 cursor-pointer'
                                : 'bg-slate-800 border border-slate-700 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            <Coins className="w-3.5 h-3.5" />
                            <span>{price.toLocaleString('id-ID')}</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled
                            className="w-full py-2 rounded-lg text-xs font-bold bg-slate-800 border border-slate-700 text-slate-500 cursor-not-allowed"
                          >
                            Terkunci
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                <p className="text-[11px] text-slate-400 text-center">
                  {economyUnlocked
                    ? `Energi: ${energy}/${GAME_CONFIG.economy.maxEnergy} · Harga energi di kasus ini naik 2× setiap pembelian (${purchaseCount}× dibeli)`
                    : `Sistem koin terbuka setelah menuntaskan Kasus 1 · Energi saat ini: ${energy}/${GAME_CONFIG.economy.maxEnergy}`}
                </p>
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>

      {/* POST-TKP OVERLAY DIALOG (NPC-only; Highlighted Keywords + Top-Right Polaroid) */}
      <AnimatePresence>
        {showPostTkpDialog && activePostDialogFrame && (() => {
          const speakerChar =
            CASE_DATA.characters.find((c) => c.id === activePostDialogFrame.speakerId) ??
            CASE_DATA.characters[0];
          const isPostTypingDone =
            postTypedCount >= activePostDialogFrame.text.length;
          const postVisuals = parseDialogVisuals(
            activePostDialogFrame.text,
            postTypedCount,
            { victimKnown: victimIdentified }
          );

          return (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              onClick={handleAdvancePostTkpDialog}
              className="absolute inset-0 z-50 bg-black/70 backdrop-blur-[2px] flex flex-col justify-end p-5 sm:p-8 cursor-pointer select-none"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleAdvancePostTkpDialog();
                }
              }}
            >
              <div className="mb-auto flex items-start justify-between gap-4">
                <span className="font-mono-tabular text-xs text-slate-300 bg-black/60 px-2.5 py-1 rounded border border-slate-700">
                  {postDialogIndex + 1} / {CASE_DATA.postTkpDialogs.length}
                </span>
                <DialogCornerPolaroids polaroids={postVisuals.polaroids} />
              </div>

              <div className="flex flex-col sm:flex-row items-end gap-4 sm:gap-5 max-w-5xl w-full mx-auto">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activePostDialogFrame.speakerId}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{ duration: 0.2 }}
                    className="w-32 h-32 sm:w-44 sm:h-44 shrink-0 rounded-xl overflow-hidden border-2 border-amber-500/50 bg-[#0d1422] shadow-2xl"
                  >
                    <img
                      src={CHARACTER_PORTRAITS[speakerChar.id]}
                      alt={speakerChar.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  </motion.div>
                </AnimatePresence>

                <div className="flex-1 w-full bg-[#0d1422]/95 border border-slate-700/90 rounded-xl p-5 sm:p-6 shadow-2xl">
                  <div className="mb-2">
                    <h2 className="font-display text-lg sm:text-2xl font-bold text-slate-50">
                      {speakerChar.name}
                    </h2>
                    <p className="text-xs text-amber-400 mt-0.5">
                      {speakerChar.role} · {speakerChar.department}
                    </p>
                  </div>

                  <p className="text-sm sm:text-base text-slate-100 leading-relaxed min-h-[3.75rem]">
                    <HighlightedDialogText
                      segments={postVisuals.segments}
                      isTypingDone={isPostTypingDone}
                    />
                  </p>

                  <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-800">
                    <span className="text-xs text-slate-400">
                      {isPostTypingDone
                        ? 'Ketuk layar untuk lanjut'
                        : 'Ketuk untuk selesaikan teks'}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAdvancePostTkpDialog();
                      }}
                      className="px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>
                        {!isPostTypingDone
                          ? 'Lewati Ketik'
                          : postDialogIndex + 1 < CASE_DATA.postTkpDialogs.length
                          ? 'Lanjut'
                          : 'Selesai'}
                      </span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })()}

        {showPostTkp2Dialog && activePost2DialogFrame && (() => {
          const speakerChar =
            CASE_DATA.characters.find((c) => c.id === activePost2DialogFrame.speakerId) ??
            CASE_DATA.characters[0];
          const isPost2TypingDone =
            post2TypedCount >= activePost2DialogFrame.text.length;
          const post2Visuals = parseDialogVisuals(
            activePost2DialogFrame.text,
            post2TypedCount,
            { victimKnown: victimIdentified }
          );

          return (
            <motion.div
              key="post-tkp2-dialog"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              onClick={handleAdvancePostTkp2Dialog}
              className="absolute inset-0 z-50 bg-black/70 backdrop-blur-[2px] flex flex-col justify-end p-5 sm:p-8 cursor-pointer select-none"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleAdvancePostTkp2Dialog();
                }
              }}
            >
              <div className="mb-auto flex items-start justify-between gap-4">
                <span className="font-mono-tabular text-xs text-slate-300 bg-black/60 px-2.5 py-1 rounded border border-slate-700">
                  {post2DialogIndex + 1} / {CASE_DATA.postTkp2Dialogs.length}
                </span>
                <DialogCornerPolaroids polaroids={post2Visuals.polaroids} />
              </div>

              <div className="flex flex-col sm:flex-row items-end gap-4 sm:gap-5 max-w-5xl w-full mx-auto">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activePost2DialogFrame.speakerId}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{ duration: 0.2 }}
                    className="w-32 h-32 sm:w-44 sm:h-44 shrink-0 rounded-xl overflow-hidden border-2 border-amber-500/50 bg-[#0d1422] shadow-2xl"
                  >
                    <img
                      src={CHARACTER_PORTRAITS[speakerChar.id]}
                      alt={speakerChar.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  </motion.div>
                </AnimatePresence>

                <div className="flex-1 w-full bg-[#0d1422]/95 border border-slate-700/90 rounded-xl p-5 sm:p-6 shadow-2xl">
                  <div className="mb-2">
                    <h2 className="font-display text-lg sm:text-2xl font-bold text-slate-50">
                      {speakerChar.name}
                    </h2>
                    <p className="text-xs text-amber-400 mt-0.5">
                      {speakerChar.role} · {speakerChar.department}
                    </p>
                  </div>

                  <p className="text-sm sm:text-base text-slate-100 leading-relaxed min-h-[3.75rem]">
                    <HighlightedDialogText
                      segments={post2Visuals.segments}
                      isTypingDone={isPost2TypingDone}
                    />
                  </p>

                  <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-800">
                    <span className="text-xs text-slate-400">
                      {isPost2TypingDone
                        ? 'Ketuk layar untuk lanjut'
                        : 'Ketuk untuk selesaikan teks'}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAdvancePostTkp2Dialog();
                      }}
                      className="px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>
                        {!isPost2TypingDone
                          ? 'Lewati Ketik'
                          : post2DialogIndex + 1 < CASE_DATA.postTkp2Dialogs.length
                          ? 'Lanjut'
                          : 'Selesai'}
                      </span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })()}

        {showPostTkp3Dialog && activePost3DialogFrame && (() => {
          const speakerChar =
            CASE_DATA.characters.find((c) => c.id === activePost3DialogFrame.speakerId) ??
            CASE_DATA.characters[0];
          const isPost3TypingDone =
            post3TypedCount >= activePost3DialogFrame.text.length;
          const post3Visuals = parseDialogVisuals(
            activePost3DialogFrame.text,
            post3TypedCount,
            { victimKnown: victimIdentified }
          );

          return (
            <motion.div
              key="post-tkp3-dialog"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              onClick={handleAdvancePostTkp3Dialog}
              className="absolute inset-0 z-50 bg-black/70 backdrop-blur-[2px] flex flex-col justify-end p-5 sm:p-8 cursor-pointer select-none"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleAdvancePostTkp3Dialog();
                }
              }}
            >
              <div className="mb-auto flex items-start justify-between gap-4">
                <span className="font-mono-tabular text-xs text-slate-300 bg-black/60 px-2.5 py-1 rounded border border-slate-700">
                  {post3DialogIndex + 1} / {CASE_DATA.postTkp3Dialogs.length}
                </span>
                <DialogCornerPolaroids polaroids={post3Visuals.polaroids} />
              </div>

              <div className="flex flex-col sm:flex-row items-end gap-4 sm:gap-5 max-w-5xl w-full mx-auto">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activePost3DialogFrame.speakerId}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{ duration: 0.2 }}
                    className="w-32 h-32 sm:w-44 sm:h-44 shrink-0 rounded-xl overflow-hidden border-2 border-amber-500/50 bg-[#0d1422] shadow-2xl"
                  >
                    <img
                      src={CHARACTER_PORTRAITS[speakerChar.id]}
                      alt={speakerChar.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  </motion.div>
                </AnimatePresence>

                <div className="flex-1 w-full bg-[#0d1422]/95 border border-slate-700/90 rounded-xl p-5 sm:p-6 shadow-2xl">
                  <div className="mb-2">
                    <h2 className="font-display text-lg sm:text-2xl font-bold text-slate-50">
                      {speakerChar.name}
                    </h2>
                    <p className="text-xs text-amber-400 mt-0.5">
                      {speakerChar.role} · {speakerChar.department}
                    </p>
                  </div>

                  <p className="text-sm sm:text-base text-slate-100 leading-relaxed min-h-[3.75rem]">
                    <HighlightedDialogText
                      segments={post3Visuals.segments}
                      isTypingDone={isPost3TypingDone}
                    />
                  </p>

                  <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-800">
                    <span className="text-xs text-slate-400">
                      {isPost3TypingDone
                        ? 'Ketuk layar untuk lanjut'
                        : 'Ketuk untuk selesaikan teks'}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAdvancePostTkp3Dialog();
                      }}
                      className="px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>
                        {!isPost3TypingDone
                          ? 'Lewati Ketik'
                          : post3DialogIndex + 1 < CASE_DATA.postTkp3Dialogs.length
                          ? 'Lanjut'
                          : 'Selesai'}
                      </span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })()}
      </AnimatePresence>

      {/* LAB RESULT STORY SEQUENCE OVERLAY (Dialog with Keyword Highlights + Top-Right Polaroids) */}
      <AnimatePresence>
        {activeResultFlow && activeResultSequence && activeResultFlow.step === 'dialog' && activeResultDialogFrame && (() => {
          const teamChar = CASE_DATA.characters.find(
            (c) => c.id === activeResultDialogFrame.speakerId
          );
          const suspectPortrait =
            !teamChar &&
            activeResultDialogFrame.speakerId in SUSPECT_PORTRAITS
              ? SUSPECT_PORTRAITS[activeResultDialogFrame.speakerId as SuspectId]
              : null;
          const portraitSrc = teamChar
            ? CHARACTER_PORTRAITS[teamChar.id]
            : suspectPortrait ?? CHARACTER_PORTRAITS.ferdy;
          const speakerName =
            activeResultDialogFrame.speakerName ?? teamChar?.name ?? 'Detektif';
          const speakerRole =
            activeResultDialogFrame.speakerRole ??
            (teamChar ? `${teamChar.role} · ${teamChar.department}` : 'Saksi');
          const isTypingDone =
            resultTypedCount >= activeResultDialogFrame.text.length;
          const isVictimKnownInResult =
            victimIdentified ||
            (activeResultFlow.evidenceId === 'ev_mayat' &&
              activeResultFlow.dialogIdx >= 1) ||
            activeResultFlow.evidenceId === 'ev_dokumen';
          const resultVisuals = parseDialogVisuals(
            activeResultDialogFrame.text,
            resultTypedCount,
            { victimKnown: isVictimKnownInResult }
          );

          return (
            <motion.div
              key="result-dialog-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={handleAdvanceResultDialog}
              className="absolute inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex flex-col justify-end p-5 sm:p-8 cursor-pointer select-none"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleAdvanceResultDialog();
                }
              }}
            >
              <div className="mb-auto flex items-start justify-between gap-4">
                <span className="font-mono-tabular text-xs text-slate-300 bg-black/60 px-2.5 py-1 rounded border border-slate-700">
                  {activeResultFlow.dialogIdx + 1} / {activeResultSequence.dialogs.length}
                </span>
                <DialogCornerPolaroids polaroids={resultVisuals.polaroids} />
              </div>

              <div className="flex flex-col sm:flex-row items-end gap-4 sm:gap-5 max-w-5xl w-full mx-auto">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeResultDialogFrame.speakerId}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{ duration: 0.2 }}
                    className="w-32 h-32 sm:w-44 sm:h-44 shrink-0 rounded-xl overflow-hidden border-2 border-amber-500/50 bg-[#0d1422] shadow-2xl"
                  >
                    <img
                      src={portraitSrc}
                      alt={speakerName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  </motion.div>
                </AnimatePresence>

                <div className="flex-1 w-full bg-[#0d1422]/95 border border-slate-700/90 rounded-xl p-5 sm:p-6 shadow-2xl">
                  <div className="mb-2">
                    <h2 className="font-display text-lg sm:text-2xl font-bold text-slate-50">
                      {speakerName}
                    </h2>
                    <p className="text-xs text-amber-400 mt-0.5">{speakerRole}</p>
                  </div>

                  <p className="text-sm sm:text-base text-slate-100 leading-relaxed min-h-[3.75rem]">
                    <HighlightedDialogText
                      segments={resultVisuals.segments}
                      isTypingDone={isTypingDone}
                    />
                  </p>

                  <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-800">
                    <span className="text-xs text-slate-400">
                      {isTypingDone
                        ? 'Ketuk layar untuk lanjut'
                        : 'Ketuk untuk selesaikan teks'}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAdvanceResultDialog();
                      }}
                      className="px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>
                        {!isTypingDone
                          ? 'Lewati Ketik'
                          : activeResultFlow.dialogIdx + 1 <
                            activeResultSequence.dialogs.length
                          ? 'Lanjut'
                          : 'Lihat Ringkasan'}
                      </span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })()}

        {activeResultFlow && activeResultSequence && activeResultFlow.step === 'modal' && (() => {
          const modal = activeResultSequence.modals[activeResultFlow.modalIdx];
          if (!modal) return null;

          const renderModalPhoto = () => {
            if (modal.photoType === 'victim_bambang') {
              return (
                <img
                  src={VICTIM_BAMBANG_PORTRAIT}
                  alt={modal.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top"
                />
              );
            }
            if (modal.photoType === 'evidence_cctv') {
              return (
                <div className="w-full h-full p-5 flex items-center justify-center">
                  <SceneItemSprite spriteKey="cctv" className="w-full h-full" />
                </div>
              );
            }
            if (modal.photoType === 'evidence_koper') {
              return (
                <div className="w-full h-full p-5 flex items-center justify-center">
                  <SceneItemSprite spriteKey="koper" className="w-full h-full" />
                </div>
              );
            }
            if (modal.photoType === 'evidence_robekkan') {
              return (
                <div className="w-full h-full p-5 flex items-center justify-center">
                  <SceneItemSprite
                    spriteKey="tumpukkan_robekkan_kertas"
                    className="w-full h-full"
                  />
                </div>
              );
            }
            if (modal.photoType === 'evidence_tongkat') {
              return (
                <div className="w-full h-full p-5 flex items-center justify-center">
                  <SceneItemSprite
                    spriteKey="tkp3_pukulan_baseball"
                    className="w-full h-full"
                  />
                </div>
              );
            }
            const src = SUSPECT_PORTRAITS[modal.photoType];
            return (
              <img
                src={src}
                alt={modal.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top"
              />
            );
          };

          const handleNextModal = () => {
            const nextModalIdx = activeResultFlow.modalIdx + 1;
            if (nextModalIdx < activeResultSequence.modals.length) {
              setActiveResultFlow({ ...activeResultFlow, modalIdx: nextModalIdx });
            } else {
              finishEvidenceResultFlow(activeResultFlow.evidenceId);
            }
          };

          return (
            <motion.div
              key={`result-modal-${modal.id}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-6"
            >
              <motion.div
                initial={{ scale: 0.88, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.92, opacity: 0 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-sm bg-[#0f172a] border border-amber-500/40 rounded-2xl p-6 shadow-2xl flex flex-col items-center text-center gap-4 text-slate-100"
              >
                <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-amber-400">
                  {modal.subtitle}
                </p>

                <div className="w-36 h-40 rounded-2xl overflow-hidden border-2 border-amber-500/50 bg-gradient-to-b from-slate-800 to-slate-950 shadow-xl">
                  {renderModalPhoto()}
                </div>

                <h3 className="font-display text-2xl font-extrabold text-white">
                  {modal.title}
                </h3>

                {modal.icons.length > 0 && (
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    {modal.icons.map((ic) => (
                      <div
                        key={ic.id}
                        className="relative group/modalicon px-3 py-2 rounded-xl border border-slate-700 bg-slate-900 hover:border-amber-400/70 flex items-center gap-2 cursor-default transition-colors"
                      >
                        {renderTraitIcon(ic.iconKey, 'w-4 h-4 text-amber-400 shrink-0')}
                        <span className="text-xs font-bold text-slate-100">
                          {ic.label}
                        </span>

                        <div className="pointer-events-none opacity-0 group-hover/modalicon:opacity-100 transition-opacity duration-150 absolute left-1/2 -translate-x-1/2 bottom-full mb-2 w-56 px-3 py-2 rounded-xl bg-[#04060c] border border-amber-500/50 shadow-2xl z-50 text-center">
                          <p className="text-[11px] text-amber-100 leading-relaxed">
                            {ic.detail}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleNextModal}
                  className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-extrabold text-xs tracking-wide cursor-pointer shadow-[0_8px_20px_rgba(249,115,22,0.35)] transition-all"
                >
                  {modal.ctaLabel}
                </button>
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>

      {/* SUSPECT INTERROGATION OVERLAY DIALOG (NPC-only; Highlighted Keywords + Top-Right Polaroids) */}
      <AnimatePresence>
        {activeInterrogation && activeInterrogationSuspect && activeInterrogationFrame && (() => {
          const teamChar = CASE_DATA.characters.find(
            (c) => c.id === activeInterrogationFrame.speakerId
          );
          const suspectPortrait =
            !teamChar &&
            activeInterrogationFrame.speakerId in SUSPECT_PORTRAITS
              ? SUSPECT_PORTRAITS[activeInterrogationFrame.speakerId as SuspectId]
              : null;
          const portraitSrc = teamChar
            ? CHARACTER_PORTRAITS[teamChar.id]
            : suspectPortrait ?? SUSPECT_PORTRAITS[activeInterrogationSuspect.portraitKey];
          const speakerName =
            activeInterrogationFrame.speakerName ?? teamChar?.name ?? activeInterrogationSuspect.name;
          const speakerRole =
            activeInterrogationFrame.speakerRole ??
            (teamChar ? `${teamChar.role} · ${teamChar.department}` : activeInterrogationSuspect.relation);
          const isTypingDone =
            interrogateTypedCount >= activeInterrogationFrame.text.length;
          const interrogateVisuals = parseDialogVisuals(
            activeInterrogationFrame.text,
            interrogateTypedCount,
            { victimKnown: victimIdentified }
          );

          return (
            <motion.div
              key="interrogation-dialog-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={handleAdvanceInterrogation}
              className="absolute inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex flex-col justify-end p-5 sm:p-8 cursor-pointer select-none"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleAdvanceInterrogation();
                }
              }}
            >
              <div className="mb-auto flex items-start justify-between gap-4">
                <span className="font-mono-tabular text-xs text-slate-300 bg-black/60 px-2.5 py-1 rounded border border-slate-700">
                  {activeInterrogation.dialogIdx + 1} / {activeInterrogationDialogs.length}
                </span>
                <DialogCornerPolaroids polaroids={interrogateVisuals.polaroids} />
              </div>

              <div className="flex flex-col sm:flex-row items-end gap-4 sm:gap-5 max-w-5xl w-full mx-auto">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeInterrogationFrame.speakerId}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{ duration: 0.2 }}
                    className="w-32 h-32 sm:w-44 sm:h-44 shrink-0 rounded-xl overflow-hidden border-2 border-amber-500/50 bg-[#0d1422] shadow-2xl"
                  >
                    <img
                      src={portraitSrc}
                      alt={speakerName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  </motion.div>
                </AnimatePresence>

                <div className="flex-1 w-full bg-[#0d1422]/95 border border-slate-700/90 rounded-xl p-5 sm:p-6 shadow-2xl">
                  <div className="mb-2">
                    <h2 className="font-display text-lg sm:text-2xl font-bold text-slate-50">
                      {speakerName}
                    </h2>
                    <p className="text-xs text-amber-400 mt-0.5">{speakerRole}</p>
                  </div>

                  <p className="text-sm sm:text-base text-slate-100 leading-relaxed min-h-[3.75rem]">
                    <HighlightedDialogText
                      segments={interrogateVisuals.segments}
                      isTypingDone={isTypingDone}
                    />
                  </p>

                  <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-800">
                    <span className="text-xs text-slate-400">
                      {isTypingDone
                        ? 'Ketuk layar untuk lanjut'
                        : 'Ketuk untuk selesaikan teks'}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAdvanceInterrogation();
                      }}
                      className="px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>
                        {!isTypingDone
                          ? 'Lewati Ketik'
                          : activeInterrogation.dialogIdx + 1 <
                            activeInterrogationDialogs.length
                          ? 'Lanjut'
                          : 'Selesai'}
                      </span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })()}
      </AnimatePresence>

      {/* CAPTURE FEEDBACK MODAL (With Dramatic BERSALAH Stamp Slam on Brando) */}
      <AnimatePresence>
        {captureFeedback && (() => {
          const suspect = CASE_DATA.suspects.find(
            (s) => s.id === captureFeedback.suspectId
          );
          if (!suspect) return null;
          return (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-50 bg-black/82 backdrop-blur-sm flex items-center justify-center p-6"
            >
              <motion.div
                initial={{ scale: 0.88, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.92, opacity: 0 }}
                className={`w-full max-w-sm bg-[#0f172a] border rounded-2xl p-6 shadow-2xl flex flex-col items-center text-center gap-4 text-slate-100 ${
                  captureFeedback.isCorrect
                    ? 'border-orange-500/60 shadow-[0_0_50px_rgba(249,115,22,0.28)]'
                    : 'border-rose-500/45'
                }`}
              >
                <div className="relative w-36 h-40 rounded-2xl overflow-hidden border-2 border-amber-500/50 bg-gradient-to-b from-slate-800 to-slate-950">
                  <img
                    src={SUSPECT_PORTRAITS[suspect.portraitKey]}
                    alt={suspect.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                  {captureFeedback.isCorrect && (
                    <motion.div
                      initial={{ scale: 2.6, rotate: -24, opacity: 0 }}
                      animate={{ scale: 1, rotate: -12, opacity: 1 }}
                      transition={{
                        delay: 0.16,
                        duration: 0.34,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="absolute inset-0 flex items-center justify-center pointer-events-none"
                    >
                      <span className="px-3.5 py-1 rounded border-[3px] border-rose-500 bg-rose-950/85 text-rose-400 font-display text-xl font-black tracking-[0.18em] uppercase shadow-[0_0_24px_rgba(244,63,94,0.85)]">
                        BERSALAH
                      </span>
                    </motion.div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <h3 className="font-display text-xl font-extrabold text-white">
                    {captureFeedback.isCorrect
                      ? `${suspect.name} Terbukti Bersalah!`
                      : 'Bukti Tidak Cocok'}
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {captureFeedback.isCorrect
                      ? 'Seluruh ciri-ciri pelaku cocok dengan Brando—hubungan dekat dengan Bambang, tinggi badan 179 cm (> 170 cm), perokok, serta golongan darah A+ sesuai DNA pada tongkat bisbol!'
                      : `Ciri-ciri pelaku yang ditemukan belum seluruhnya cocok dengan ${suspect.name}. Periksa kembali kecocokan setiap ciri sebelum menangkap pelaku.`}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const wasCorrect = captureFeedback.isCorrect;
                    setCaptureFeedback(null);
                    if (wasCorrect) {
                      setSelectedSuspectId(null);
                      setBoardTab('tkp');
                      setConfessionTypedCount(0);
                      setConfessionSequence({ step: 'dialog', dialogIdx: 0 });
                    }
                  }}
                  className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-extrabold text-xs cursor-pointer transition-colors shadow-[0_8px_20px_rgba(249,115,22,0.35)]"
                >
                  {captureFeedback.isCorrect ? 'Dengarkan Pengakuan' : 'Periksa Ulang'}
                </button>
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>

      {/* BRANDO POST-INTERROGATION SEQUENCE: New TKP Modal -> Progress -> Ferdy Followup -> Relation Modal */}
      <AnimatePresence>
        {brandoPostSequence?.step === 'new_tkp_modal' && (
          <motion.div
            key="brando-new-tkp-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.88, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-sm bg-[#0f172a] border border-emerald-500/45 rounded-2xl p-6 shadow-2xl flex flex-col items-center text-center gap-4 text-slate-100"
            >
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-emerald-400">
                TKP Baru Terbuka
              </p>

              <div className="w-56 h-36 rounded-2xl overflow-hidden border-2 border-emerald-500/50 bg-slate-900 shadow-xl">
                <img
                  src={SCENE_BG_TKP_B}
                  alt="Lahan Sawit"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="space-y-1">
                <h3 className="font-display text-2xl font-extrabold text-white">
                  Lahan Sawit
                </h3>
                <p className="text-xs text-slate-300">
                  Lokasi TKP 2 · Perkebunan Sawit Kang Owi
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setBrandoPostSequence({ step: 'waiting_checkpoint', dialogIdx: 0 });
                  triggerCheckpointOverlay('cp_talk_suspect_brando');
                }}
                className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-extrabold text-xs tracking-wide cursor-pointer shadow-[0_8px_20px_rgba(249,115,22,0.35)] transition-all"
              >
                Lanjutkan
              </button>
            </motion.div>
          </motion.div>
        )}

        {brandoPostSequence?.step === 'ferdy_dialog' && activeBrandoFollowupFrame && (() => {
          const ferdyChar =
            CASE_DATA.characters.find((c) => c.id === activeBrandoFollowupFrame.speakerId) ??
            CASE_DATA.characters[0];
          const isTypingDone =
            brandoFollowupTypedCount >= activeBrandoFollowupFrame.text.length;
          const followupVisuals = parseDialogVisuals(
            activeBrandoFollowupFrame.text,
            brandoFollowupTypedCount,
            { victimKnown: victimIdentified }
          );

          return (
            <motion.div
              key="brando-ferdy-followup-dialog"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={handleAdvanceBrandoFollowup}
              className="absolute inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex flex-col justify-end p-5 sm:p-8 cursor-pointer select-none"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleAdvanceBrandoFollowup();
                }
              }}
            >
              <div className="mb-auto flex items-start justify-between gap-4">
                <span className="font-mono-tabular text-xs text-slate-300 bg-black/60 px-2.5 py-1 rounded border border-slate-700">
                  {brandoPostSequence.dialogIdx + 1} / {CASE_DATA.brandoFollowupDialogs.length}
                </span>
                <DialogCornerPolaroids polaroids={followupVisuals.polaroids} />
              </div>

              <div className="flex flex-col sm:flex-row items-end gap-4 sm:gap-5 max-w-5xl w-full mx-auto">
                <motion.div
                  key={ferdyChar.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2 }}
                  className="w-32 h-32 sm:w-44 sm:h-44 shrink-0 rounded-xl overflow-hidden border-2 border-amber-500/50 bg-[#0d1422] shadow-2xl"
                >
                  <img
                    src={CHARACTER_PORTRAITS[ferdyChar.id]}
                    alt={ferdyChar.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                </motion.div>

                <div className="flex-1 w-full bg-[#0d1422]/95 border border-slate-700/90 rounded-xl p-5 sm:p-6 shadow-2xl">
                  <div className="mb-2">
                    <h2 className="font-display text-lg sm:text-2xl font-bold text-slate-50">
                      {ferdyChar.name}
                    </h2>
                    <p className="text-xs text-amber-400 mt-0.5">
                      {ferdyChar.role} · {ferdyChar.department}
                    </p>
                  </div>

                  <p className="text-sm sm:text-base text-slate-100 leading-relaxed min-h-[3.75rem]">
                    <HighlightedDialogText
                      segments={followupVisuals.segments}
                      isTypingDone={isTypingDone}
                    />
                  </p>

                  <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-800">
                    <span className="text-xs text-slate-400">
                      {isTypingDone
                        ? 'Ketuk layar untuk lanjut'
                        : 'Ketuk untuk selesaikan teks'}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAdvanceBrandoFollowup();
                      }}
                      className="px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>
                        {!isTypingDone
                          ? 'Lewati Ketik'
                          : brandoPostSequence.dialogIdx + 1 <
                            CASE_DATA.brandoFollowupDialogs.length
                          ? 'Lanjut'
                          : 'Lihat Catatan'}
                      </span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })()}

        {brandoPostSequence?.step === 'relation_modal' && (
          <motion.div
            key="brando-relation-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.88, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-sm bg-[#0f172a] border border-rose-500/45 rounded-2xl p-6 shadow-2xl flex flex-col items-center text-center gap-4 text-slate-100"
            >
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-rose-400">
                Fakta Baru Tersangka
              </p>

              <div className="w-36 h-40 rounded-2xl overflow-hidden border-2 border-rose-500/50 bg-gradient-to-b from-slate-800 to-slate-950 shadow-xl">
                <img
                  src={SUSPECT_PORTRAITS.suspect_brando}
                  alt="Brando"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top"
                />
              </div>

              <h3 className="font-display text-2xl font-extrabold text-white">
                Brando
              </h3>

              <div className="px-3.5 py-2.5 rounded-xl border border-rose-500/40 bg-rose-950/35 flex items-center justify-center gap-2">
                <Heart className="w-4 h-4 text-rose-400 fill-current shrink-0" />
                <span className="text-xs font-bold text-rose-100">
                  Memiliki hubungan dekat dengan Bambang
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setBrandoPostSequence(null);
                  setSelectedSuspectId(null);
                  completeBrandoFollowup();
                }}
                className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-extrabold text-xs tracking-wide cursor-pointer shadow-[0_8px_20px_rgba(249,115,22,0.35)] transition-all"
              >
                Lanjutkan
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* DR. TEAR RE-AUTOPSY SEQUENCE (Sutardi bursts in -> Ferdy calms -> Dr. Tear ash clue -> Perokok modal) */}
      <AnimatePresence>
        {tearSmokerSequence?.step === 'dialog' && activeTearSmokerFrame && (() => {
          const teamChar = CASE_DATA.characters.find(
            (c) => c.id === activeTearSmokerFrame.speakerId
          );
          const suspectPortrait =
            !teamChar && activeTearSmokerFrame.speakerId in SUSPECT_PORTRAITS
              ? SUSPECT_PORTRAITS[activeTearSmokerFrame.speakerId as SuspectId]
              : null;
          const portraitSrc = teamChar
            ? CHARACTER_PORTRAITS[teamChar.id]
            : suspectPortrait ?? CHARACTER_PORTRAITS.ferdy;
          const speakerName =
            activeTearSmokerFrame.speakerName ?? teamChar?.name ?? 'Detektif';
          const speakerRole =
            activeTearSmokerFrame.speakerRole ??
            (teamChar ? `${teamChar.role} · ${teamChar.department}` : 'Adik Korban');
          const isTypingDone =
            tearSmokerTypedCount >= activeTearSmokerFrame.text.length;
          const tearVisuals = parseDialogVisuals(
            activeTearSmokerFrame.text,
            tearSmokerTypedCount,
            { victimKnown: victimIdentified }
          );

          return (
            <motion.div
              key="tear-smoker-dialog"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={handleAdvanceTearSmoker}
              className="absolute inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex flex-col justify-end p-5 sm:p-8 cursor-pointer select-none"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleAdvanceTearSmoker();
                }
              }}
            >
              <div className="mb-auto flex items-start justify-between gap-4">
                <span className="font-mono-tabular text-xs text-slate-300 bg-black/60 px-2.5 py-1 rounded border border-slate-700">
                  {tearSmokerSequence.dialogIdx + 1} / {CASE_DATA.tearSmokerDialogs.length}
                </span>
                <DialogCornerPolaroids polaroids={tearVisuals.polaroids} />
              </div>

              <div className="flex flex-col sm:flex-row items-end gap-4 sm:gap-5 max-w-5xl w-full mx-auto">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTearSmokerFrame.speakerId}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{ duration: 0.2 }}
                    className="w-32 h-32 sm:w-44 sm:h-44 shrink-0 rounded-xl overflow-hidden border-2 border-amber-500/50 bg-[#0d1422] shadow-2xl"
                  >
                    <img
                      src={portraitSrc}
                      alt={speakerName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  </motion.div>
                </AnimatePresence>

                <div className="flex-1 w-full bg-[#0d1422]/95 border border-slate-700/90 rounded-xl p-5 sm:p-6 shadow-2xl">
                  <div className="mb-2">
                    <h2 className="font-display text-lg sm:text-2xl font-bold text-slate-50">
                      {speakerName}
                    </h2>
                    <p className="text-xs text-amber-400 mt-0.5">{speakerRole}</p>
                  </div>

                  <p className="text-sm sm:text-base text-slate-100 leading-relaxed min-h-[3.75rem]">
                    <HighlightedDialogText
                      segments={tearVisuals.segments}
                      isTypingDone={isTypingDone}
                    />
                  </p>

                  <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-800">
                    <span className="text-xs text-slate-400">
                      {isTypingDone
                        ? 'Ketuk layar untuk lanjut'
                        : 'Ketuk untuk selesaikan teks'}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAdvanceTearSmoker();
                      }}
                      className="px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>
                        {!isTypingDone
                          ? 'Lewati Ketik'
                          : tearSmokerSequence.dialogIdx + 1 <
                            CASE_DATA.tearSmokerDialogs.length
                          ? 'Lanjut'
                          : 'Lihat Ciri Baru'}
                      </span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })()}

        {tearSmokerSequence?.step === 'modal' && (
          <motion.div
            key="tear-smoker-trait-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.88, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-sm bg-[#0f172a] border border-amber-500/45 rounded-2xl p-6 shadow-2xl flex flex-col items-center text-center gap-4 text-slate-100"
            >
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-amber-400">
                Hasil Otopsi Ulang
              </p>

              <div className="w-32 h-32 rounded-2xl border-2 border-amber-500/50 bg-gradient-to-b from-slate-800 to-slate-950 shadow-xl flex items-center justify-center">
                <Cigarette className="w-16 h-16 text-amber-400" />
              </div>

              <div className="space-y-1">
                <h3 className="font-display text-2xl font-extrabold text-white">
                  Ciri Pelaku: Perokok
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Ditemukan partikel abu rokok asing & tar nikotin pada kerah jasad Bambang.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setTearSmokerSequence(null);
                  setSelectedSuspectId(null);
                  unlockSmokerClue();
                  triggerCheckpointOverlay('cp_talk_kang_owi_2');
                }}
                className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-extrabold text-xs tracking-wide cursor-pointer shadow-[0_8px_20px_rgba(249,115,22,0.35)] transition-all"
              >
                Lanjutkan
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* BRANDO PHASE 2 FOLLOW-UP SEQUENCE (Ferdy confirms Perokok -> Smoker Modal -> Rumah Brando TKP 3 Unlock) */}
      <AnimatePresence>
        {brandoPhase2Sequence?.step === 'dialog' && activeBrandoPhase2Frame && (() => {
          const ferdyChar =
            CASE_DATA.characters.find((c) => c.id === activeBrandoPhase2Frame.speakerId) ??
            CASE_DATA.characters[0];
          const isTypingDone =
            brandoPhase2TypedCount >= activeBrandoPhase2Frame.text.length;
          const phase2Visuals = parseDialogVisuals(
            activeBrandoPhase2Frame.text,
            brandoPhase2TypedCount,
            { victimKnown: victimIdentified }
          );

          return (
            <motion.div
              key="brando-phase2-dialog"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={handleAdvanceBrandoPhase2}
              className="absolute inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex flex-col justify-end p-5 sm:p-8 cursor-pointer select-none"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleAdvanceBrandoPhase2();
                }
              }}
            >
              <div className="mb-auto flex items-start justify-between gap-4">
                <span className="font-mono-tabular text-xs text-slate-300 bg-black/60 px-2.5 py-1 rounded border border-slate-700">
                  {brandoPhase2Sequence.dialogIdx + 1} /{' '}
                  {CASE_DATA.brandoPhase2FollowupDialogs.length}
                </span>
                <DialogCornerPolaroids polaroids={phase2Visuals.polaroids} />
              </div>

              <div className="flex flex-col sm:flex-row items-end gap-4 sm:gap-5 max-w-5xl w-full mx-auto">
                <motion.div
                  key={ferdyChar.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2 }}
                  className="w-32 h-32 sm:w-44 sm:h-44 shrink-0 rounded-xl overflow-hidden border-2 border-amber-500/50 bg-[#0d1422] shadow-2xl"
                >
                  <img
                    src={CHARACTER_PORTRAITS[ferdyChar.id]}
                    alt={ferdyChar.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                </motion.div>

                <div className="flex-1 w-full bg-[#0d1422]/95 border border-slate-700/90 rounded-xl p-5 sm:p-6 shadow-2xl">
                  <div className="mb-2">
                    <h2 className="font-display text-lg sm:text-2xl font-bold text-slate-50">
                      {ferdyChar.name}
                    </h2>
                    <p className="text-xs text-amber-400 mt-0.5">
                      {ferdyChar.role} · {ferdyChar.department}
                    </p>
                  </div>

                  <p className="text-sm sm:text-base text-slate-100 leading-relaxed min-h-[3.75rem]">
                    <HighlightedDialogText
                      segments={phase2Visuals.segments}
                      isTypingDone={isTypingDone}
                    />
                  </p>

                  <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-800">
                    <span className="text-xs text-slate-400">
                      {isTypingDone
                        ? 'Ketuk layar untuk lanjut'
                        : 'Ketuk untuk selesaikan teks'}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAdvanceBrandoPhase2();
                      }}
                      className="px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>
                        {!isTypingDone
                          ? 'Lewati Ketik'
                          : brandoPhase2Sequence.dialogIdx + 1 <
                            CASE_DATA.brandoPhase2FollowupDialogs.length
                          ? 'Lanjut'
                          : 'Lihat Fakta Baru'}
                      </span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })()}

        {brandoPhase2Sequence?.step === 'smoker_modal' && (
          <motion.div
            key="brando-phase2-smoker-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.88, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-sm bg-[#0f172a] border border-rose-500/45 rounded-2xl p-6 shadow-2xl flex flex-col items-center text-center gap-4 text-slate-100"
            >
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-rose-400">
                Fakta Baru Tersangka
              </p>

              <div className="w-36 h-40 rounded-2xl overflow-hidden border-2 border-rose-500/50 bg-gradient-to-b from-slate-800 to-slate-950 shadow-xl">
                <img
                  src={SUSPECT_PORTRAITS.suspect_brando}
                  alt="Brando"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top"
                />
              </div>

              <h3 className="font-display text-2xl font-extrabold text-white">
                Brando
              </h3>

              <div className="px-3.5 py-2.5 rounded-xl border border-rose-500/40 bg-rose-950/35 flex items-center justify-center gap-2">
                <Cigarette className="w-4 h-4 text-rose-400 shrink-0" />
                <span className="text-xs font-bold text-rose-100">
                  Terbukti sebagai seorang Perokok
                </span>
              </div>

              <button
                type="button"
                onClick={() =>
                  setBrandoPhase2Sequence({ step: 'tkp3_modal', dialogIdx: 0 })
                }
                className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-extrabold text-xs tracking-wide cursor-pointer shadow-[0_8px_20px_rgba(249,115,22,0.35)] transition-all"
              >
                Lanjutkan
              </button>
            </motion.div>
          </motion.div>
        )}

        {brandoPhase2Sequence?.step === 'tkp3_modal' && (
          <motion.div
            key="brando-phase2-tkp3-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.88, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-sm bg-[#0f172a] border border-emerald-500/45 rounded-2xl p-6 shadow-2xl flex flex-col items-center text-center gap-4 text-slate-100"
            >
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-emerald-400">
                TKP Baru Terbuka
              </p>

              <div className="w-56 h-36 rounded-2xl overflow-hidden border-2 border-emerald-500/50 bg-slate-900 shadow-xl">
                <img
                  src={SCENE_BG_TKP_C}
                  alt="Rumah Brando"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="space-y-1">
                <h3 className="font-display text-2xl font-extrabold text-white">
                  Rumah Brando
                </h3>
                <p className="text-xs text-slate-300">
                  Lokasi TKP 3 · Kediaman Pengusaha Saingan Bisnis
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setBrandoPhase2Sequence(null);
                  setSelectedSuspectId(null);
                  completeBrandoPhase2Followup();
                  triggerCheckpointOverlay('cp_talk_brando_2');
                }}
                className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-extrabold text-xs tracking-wide cursor-pointer shadow-[0_8px_20px_rgba(249,115,22,0.35)] transition-all"
              >
                Kembali ke Papan
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CHAPTER CHECKPOINT PROGRESS OVERLAY (Bab 1: Tahta Sang Raja) */}
      <AnimatePresence>
        {activeCheckpointOverlay && (
          <motion.div
            key={`cp-overlay-${activeCheckpointOverlay.id}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            className="absolute inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.88, y: 16, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-md bg-[#0b1220] border border-amber-500/45 rounded-2xl p-6 sm:p-7 shadow-[0_28px_80px_rgba(0,0,0,0.95)] flex flex-col items-center text-center gap-5 text-slate-100"
            >
              <div className="space-y-1">
                <p className="text-xs font-bold tracking-[0.22em] uppercase text-amber-400">
                  Bab {activeCheckpointOverlay.chapterNumber}
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  {activeCheckpointOverlay.chapterTitle}
                </h3>
              </div>

              <div className="w-full p-4 rounded-xl bg-[#070b14] border border-slate-800 space-y-3">
                <div className="flex items-center justify-between gap-2 text-left">
                  <p className="text-xs sm:text-sm font-bold text-slate-100">
                    {activeCheckpointOverlay.milestoneLabel}
                  </p>
                  <span className="font-mono-tabular text-xs font-extrabold text-emerald-400 shrink-0">
                    +{activeCheckpointOverlay.deltaPercent}%
                  </span>
                </div>

                {/* Animated Progress Bar */}
                <div className="space-y-1.5">
                  <div className="w-full h-3.5 rounded-full bg-slate-800/90 overflow-hidden border border-slate-700/70">
                    <motion.div
                      initial={{ width: `${activeCheckpointOverlay.prevPercent}%` }}
                      animate={{ width: `${activeCheckpointOverlay.nextPercent}%` }}
                      transition={{ duration: 0.85, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      className="h-full rounded-full bg-gradient-to-r from-amber-500 via-amber-400 to-emerald-400 shadow-[0_0_12px_rgba(245,158,11,0.65)]"
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs font-mono-tabular">
                    <span className="text-slate-400">Progres Kasus</span>
                    <span className="font-extrabold text-white text-sm">
                      {activeCheckpointOverlay.nextPercent}%
                    </span>
                  </div>
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed text-left">
                  {activeCheckpointOverlay.milestoneDetail}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  const closedId = activeCheckpointOverlay.id;
                  dismissCheckpointOverlay();
                  if (brandoPostSequence?.step === 'waiting_checkpoint') {
                    setBrandoFollowupTypedCount(0);
                    setBrandoPostSequence({ step: 'ferdy_dialog', dialogIdx: 0 });
                  } else if (closedId === 'cp_ev_tongkat_bisbol' && !arrestPromptShown) {
                    setArrestTypedCount(0);
                    setArrestSequence({ step: 'dialog', dialogIdx: 0 });
                  } else if (closedId === 'cp_culprit_captured' && !promotionDialogShown) {
                    setPromotionTypedCount(0);
                    setPromotionSequence({ step: 'dialog', dialogIdx: 0 });
                  }
                }}
                className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-extrabold text-xs tracking-wide cursor-pointer shadow-[0_8px_20px_rgba(249,115,22,0.35)] transition-all"
              >
                Lanjutkan Penyelidikan
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ARREST READY SEQUENCE (98%: Ferdy Dialog -> "Siap Menangkap Pelaku" Modal) */}
      <AnimatePresence>
        {arrestSequence?.step === 'dialog' && activeArrestFrame && (() => {
          const ferdyChar =
            CASE_DATA.characters.find((c) => c.id === activeArrestFrame.speakerId) ??
            CASE_DATA.characters[0];
          const isTypingDone = arrestTypedCount >= activeArrestFrame.text.length;
          const arrestVisuals = parseDialogVisuals(
            activeArrestFrame.text,
            arrestTypedCount,
            { victimKnown: victimIdentified }
          );

          return (
            <motion.div
              key="arrest-ready-dialog"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={handleAdvanceArrestDialog}
              className="absolute inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex flex-col justify-end p-5 sm:p-8 cursor-pointer select-none"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleAdvanceArrestDialog();
                }
              }}
            >
              <div className="mb-auto flex items-start justify-between gap-4">
                <span className="font-mono-tabular text-xs text-slate-300 bg-black/60 px-2.5 py-1 rounded border border-slate-700">
                  {arrestSequence.dialogIdx + 1} / {CASE_DATA.arrestReadyDialogs.length}
                </span>
                <DialogCornerPolaroids polaroids={arrestVisuals.polaroids} />
              </div>

              <div className="flex flex-col sm:flex-row items-end gap-4 sm:gap-5 max-w-5xl w-full mx-auto">
                <motion.div
                  key={ferdyChar.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2 }}
                  className="w-32 h-32 sm:w-44 sm:h-44 shrink-0 rounded-xl overflow-hidden border-2 border-amber-500/50 bg-[#0d1422] shadow-2xl"
                >
                  <img
                    src={CHARACTER_PORTRAITS[ferdyChar.id]}
                    alt={ferdyChar.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                </motion.div>

                <div className="flex-1 w-full bg-[#0d1422]/95 border border-slate-700/90 rounded-xl p-5 sm:p-6 shadow-2xl">
                  <div className="mb-2">
                    <h2 className="font-display text-lg sm:text-2xl font-bold text-slate-50">
                      {ferdyChar.name}
                    </h2>
                    <p className="text-xs text-amber-400 mt-0.5">
                      {ferdyChar.role} · {ferdyChar.department}
                    </p>
                  </div>

                  <p className="text-sm sm:text-base text-slate-100 leading-relaxed min-h-[3.75rem]">
                    <HighlightedDialogText
                      segments={arrestVisuals.segments}
                      isTypingDone={isTypingDone}
                    />
                  </p>

                  <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-800">
                    <span className="text-xs text-slate-400">
                      {isTypingDone
                        ? 'Ketuk layar untuk lanjut'
                        : 'Ketuk untuk selesaikan teks'}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAdvanceArrestDialog();
                      }}
                      className="px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>
                        {!isTypingDone
                          ? 'Lewati Ketik'
                          : arrestSequence.dialogIdx + 1 <
                            CASE_DATA.arrestReadyDialogs.length
                          ? 'Lanjut'
                          : 'Siap Tangkap'}
                      </span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })()}

        {arrestSequence?.step === 'modal' && (
          <motion.div
            key="arrest-ready-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-black/82 backdrop-blur-sm flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.88, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-sm bg-[#0f172a] border border-orange-500/50 rounded-2xl p-6 shadow-2xl flex flex-col items-center text-center gap-4 text-slate-100"
            >
              <div className="w-16 h-16 rounded-2xl bg-orange-500/15 border border-orange-400/50 flex items-center justify-center text-orange-400">
                <ShieldAlert className="w-8 h-8" />
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-amber-400">
                  Momen Penangkapan
                </p>
                <h3 className="font-display text-2xl font-extrabold text-white">
                  Siap Menangkap Pelaku
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Seluruh bukti dan 4 ciri pelaku telah terkumpul. Buka daftar tersangka untuk mencocokkan ciri dan menangkap pelaku pembunuhan Bambang!
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setArrestSequence(null);
                  setSelectedSuspectId(null);
                  markArrestPromptShown();
                  setShowCaptureBannerOverlay(true);
                }}
                className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-extrabold text-xs tracking-wide cursor-pointer shadow-[0_8px_22px_rgba(249,115,22,0.45)] transition-all flex items-center justify-center gap-2"
              >
                <ShieldAlert className="w-4 h-4" />
                <span>Tangkap Pelaku</span>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ANIMATED BANNER OVERLAY: TANGKAP PELAKUNYA */}
      <AnimatePresence>
        {showCaptureBannerOverlay && (
          <motion.div
            key="capture-banner-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowCaptureBannerOverlay(false)}
            className="absolute inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-6 cursor-pointer"
          >
            <motion.div
              initial={{ scale: 0.72, y: 18, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 1.06, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="px-8 sm:px-12 py-5 rounded-2xl bg-[#070b14]/95 border-2 border-orange-500 shadow-[0_0_55px_rgba(249,115,22,0.55)] text-center space-y-1.5"
            >
              <div className="flex items-center justify-center gap-2 text-orange-400">
                <ShieldAlert className="w-5 h-5" />
                <span className="text-[11px] font-extrabold uppercase tracking-[0.26em]">
                  Perintah Penangkapan
                </span>
              </div>
              <h2 className="font-display text-2xl sm:text-4xl font-black tracking-wider text-white uppercase">
                TANGKAP PELAKUNYA
              </h2>
              <p className="text-xs text-slate-300">
                Pilih tersangka dan cocokkan seluruh ciri pelaku (butuh 1★)
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* BRANDO CONFESSION DIALOG SEQUENCE */}
      <AnimatePresence>
        {confessionSequence?.step === 'dialog' && activeConfessionFrame && (() => {
          const teamChar = CASE_DATA.characters.find(
            (c) => c.id === activeConfessionFrame.speakerId
          );
          const suspectPortrait =
            !teamChar && activeConfessionFrame.speakerId in SUSPECT_PORTRAITS
              ? SUSPECT_PORTRAITS[activeConfessionFrame.speakerId as SuspectId]
              : null;
          const portraitSrc = teamChar
            ? CHARACTER_PORTRAITS[teamChar.id]
            : suspectPortrait ?? SUSPECT_PORTRAITS.suspect_brando;
          const speakerName =
            activeConfessionFrame.speakerName ?? teamChar?.name ?? 'Brando';
          const speakerRole =
            activeConfessionFrame.speakerRole ??
            (teamChar ? `${teamChar.role} · ${teamChar.department}` : 'Pelaku');
          const isTypingDone =
            confessionTypedCount >= activeConfessionFrame.text.length;
          const confessVisuals = parseDialogVisuals(
            activeConfessionFrame.text,
            confessionTypedCount,
            { victimKnown: true }
          );

          return (
            <motion.div
              key="confession-dialog"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={handleAdvanceConfessionDialog}
              className="absolute inset-0 z-50 bg-black/78 backdrop-blur-[2px] flex flex-col justify-end p-5 sm:p-8 cursor-pointer select-none"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleAdvanceConfessionDialog();
                }
              }}
            >
              <div className="mb-auto flex items-start justify-between gap-4">
                <span className="font-mono-tabular text-xs text-slate-300 bg-black/60 px-2.5 py-1 rounded border border-slate-700">
                  {confessionSequence.dialogIdx + 1} / {CASE_DATA.confessionDialogs.length}
                </span>
                <DialogCornerPolaroids polaroids={confessVisuals.polaroids} />
              </div>

              <div className="flex flex-col sm:flex-row items-end gap-4 sm:gap-5 max-w-5xl w-full mx-auto">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeConfessionFrame.speakerId}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{ duration: 0.2 }}
                    className="w-32 h-32 sm:w-44 sm:h-44 shrink-0 rounded-xl overflow-hidden border-2 border-amber-500/50 bg-[#0d1422] shadow-2xl"
                  >
                    <img
                      src={portraitSrc}
                      alt={speakerName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  </motion.div>
                </AnimatePresence>

                <div className="flex-1 w-full bg-[#0d1422]/95 border border-slate-700/90 rounded-xl p-5 sm:p-6 shadow-2xl">
                  <div className="mb-2">
                    <h2 className="font-display text-lg sm:text-2xl font-bold text-slate-50">
                      {speakerName}
                    </h2>
                    <p className="text-xs text-amber-400 mt-0.5">{speakerRole}</p>
                  </div>

                  <p className="text-sm sm:text-base text-slate-100 leading-relaxed min-h-[3.75rem]">
                    <HighlightedDialogText
                      segments={confessVisuals.segments}
                      isTypingDone={isTypingDone}
                    />
                  </p>

                  <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-800">
                    <span className="text-xs text-slate-400">
                      {isTypingDone
                        ? 'Ketuk layar untuk lanjut'
                        : 'Ketuk untuk selesaikan teks'}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAdvanceConfessionDialog();
                      }}
                      className="px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>
                        {!isTypingDone
                          ? 'Lewati Ketik'
                          : confessionSequence.dialogIdx + 1 <
                            CASE_DATA.confessionDialogs.length
                          ? 'Lanjut'
                          : 'Tutup Kasus'}
                      </span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })()}
      </AnimatePresence>

      {/* PROMOTION & ECONOMY UNLOCK SEQUENCE */}
      <AnimatePresence>
        {promotionSequence?.step === 'dialog' && activePromotionFrame && (() => {
          const ferdyChar =
            CASE_DATA.characters.find((c) => c.id === activePromotionFrame.speakerId) ??
            CASE_DATA.characters[0];
          const isTypingDone = promotionTypedCount >= activePromotionFrame.text.length;
          const promoVisuals = parseDialogVisuals(
            activePromotionFrame.text,
            promotionTypedCount,
            { victimKnown: true }
          );

          return (
            <motion.div
              key="promotion-dialog"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={handleAdvancePromotionDialog}
              className="absolute inset-0 z-50 bg-black/78 backdrop-blur-[2px] flex flex-col justify-end p-5 sm:p-8 cursor-pointer select-none"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleAdvancePromotionDialog();
                }
              }}
            >
              <div className="mb-auto flex items-start justify-between gap-4">
                <span className="font-mono-tabular text-xs text-slate-300 bg-black/60 px-2.5 py-1 rounded border border-slate-700">
                  {promotionSequence.dialogIdx + 1} / {CASE_DATA.promotionDialogs.length}
                </span>
                <DialogCornerPolaroids polaroids={promoVisuals.polaroids} />
              </div>

              <div className="flex flex-col sm:flex-row items-end gap-4 sm:gap-5 max-w-5xl w-full mx-auto">
                <motion.div
                  key={ferdyChar.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2 }}
                  className="w-32 h-32 sm:w-44 sm:h-44 shrink-0 rounded-xl overflow-hidden border-2 border-amber-500/50 bg-[#0d1422] shadow-2xl"
                >
                  <img
                    src={CHARACTER_PORTRAITS[ferdyChar.id]}
                    alt={ferdyChar.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                </motion.div>

                <div className="flex-1 w-full bg-[#0d1422]/95 border border-slate-700/90 rounded-xl p-5 sm:p-6 shadow-2xl">
                  <div className="mb-2">
                    <h2 className="font-display text-lg sm:text-2xl font-bold text-slate-50">
                      {ferdyChar.name}
                    </h2>
                    <p className="text-xs text-amber-400 mt-0.5">
                      {ferdyChar.role} · {ferdyChar.department}
                    </p>
                  </div>

                  <p className="text-sm sm:text-base text-slate-100 leading-relaxed min-h-[3.75rem]">
                    <HighlightedDialogText
                      segments={promoVisuals.segments}
                      isTypingDone={isTypingDone}
                    />
                  </p>

                  <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-800">
                    <span className="text-xs text-slate-400">
                      {isTypingDone
                        ? 'Ketuk layar untuk lanjut'
                        : 'Ketuk untuk selesaikan teks'}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAdvancePromotionDialog();
                      }}
                      className="px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>
                        {!isTypingDone
                          ? 'Lewati Ketik'
                          : promotionSequence.dialogIdx + 1 <
                            CASE_DATA.promotionDialogs.length
                          ? 'Lanjut'
                          : 'Terima Pangkat'}
                      </span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })()}

        {promotionSequence?.step === 'summary_modal' && (
          <motion.div
            key="promotion-summary-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.88, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-md bg-[#0b1220] border border-amber-500/50 rounded-2xl p-6 shadow-2xl flex flex-col items-center text-center gap-4 text-slate-100"
            >
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500/25 to-orange-500/25 border border-amber-400/60 flex items-center justify-center text-amber-300 shadow-[0_0_24px_rgba(245,158,11,0.35)]">
                <Award className="w-9 h-9" />
              </div>

              <div className="space-y-1">
                <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-amber-400">
                  Kenaikan Pangkat Resmi
                </p>
                <h3 className="font-display text-2xl font-extrabold text-white">
                  {player.rank} {player.name || 'Detektif'}
                </h3>
                <p className="text-xs text-slate-300">
                  Kasus 1: Tahta Sang Raja tuntas 100%! Fitur baru telah terbuka:
                </p>
              </div>

              <div className="w-full space-y-2 text-left text-xs">
                {[
                  {
                    label: 'Sistem Level & XP',
                    desc: `Mulai dari Lv.${level} · Kumpulkan XP tiap kali olah TKP`,
                  },
                  {
                    label: 'Koin Investigasi & Toko Energi',
                    desc: 'Beli Air Kemasan, Ayam Geprek, atau Nasi Padang dengan Koin',
                  },
                  {
                    label: '3 Item Taktis (Vision, Skor ×6, Koin ×2)',
                    desc: 'Tersedia di panel Pilih Item sebelum memasuki TKP',
                  },
                  {
                    label: `Target Kasus 2: ${CASE_2_UNLOCK_STARS} Bintang`,
                    desc: `Gunakan ${CASE_2_UNLOCK_STARS}★ pada tombol Kasus Berikutnya di papan penyelidikan`,
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 flex items-start gap-2.5"
                  >
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-slate-100">{item.label}</p>
                      <p className="text-[11px] text-slate-400">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setPromotionSequence(null)}
                className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-extrabold text-xs tracking-wide cursor-pointer shadow-[0_8px_20px_rgba(249,115,22,0.35)] transition-all"
              >
                Mulai Tugas Baru
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PROFILE & LEVEL PROGRESSION MODAL */}
      <AnimatePresence>
        {showProfileModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowProfileModal(false)}
            className="absolute inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm bg-[#0f172a] border border-amber-500/45 rounded-2xl p-6 shadow-2xl space-y-4 text-slate-100"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2.5">
                  <Award className="w-5 h-5 text-amber-400" />
                  <h3 className="font-display text-lg font-bold text-white">
                    Profil Detektif
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowProfileModal(false)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                  aria-label="Tutup profil"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-bold text-amber-400">{player.rank}</p>
                    <p className="font-display text-xl font-extrabold text-white">
                      {player.name || 'Detektif'}
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-orange-500 text-slate-950 font-mono-tabular font-extrabold text-xs">
                    Lv.{level}
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-mono-tabular text-slate-300">
                    <span>Progres XP</span>
                    <span>
                      {xp.toLocaleString('id-ID')} /{' '}
                      {requiredXpForNextLevel(level).toLocaleString('id-ID')} XP
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-300"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.round((xp / Math.max(1, requiredXpForNextLevel(level))) * 100)
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <p className="text-[11px] text-slate-400">Koin</p>
                  <p className="text-base font-extrabold font-mono-tabular text-amber-300 flex items-center justify-center gap-1 mt-0.5">
                    <Coins className="w-4 h-4 text-amber-400" />
                    {coins.toLocaleString('id-ID')}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <p className="text-[11px] text-slate-400">Total Bintang</p>
                  <p className="text-base font-extrabold font-mono-tabular text-amber-300 flex items-center justify-center gap-1 mt-0.5">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    {stars}
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
                <span>Syarat Kasus 2</span>
                <span
                  className={`font-mono-tabular font-bold ${
                    case2Unlocked || stars >= CASE_2_UNLOCK_STARS
                      ? 'text-emerald-400'
                      : 'text-amber-300'
                  }`}
                >
                  {case2Unlocked
                    ? 'Terbuka'
                    : stars >= CASE_2_UNLOCK_STARS
                    ? `Siap Dibuka (${CASE_2_UNLOCK_STARS}★)`
                    : `Butuh ${CASE_2_UNLOCK_STARS}★ (${stars}/${CASE_2_UNLOCK_STARS})`}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setShowProfileModal(false)}
                className="w-full py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-extrabold text-xs cursor-pointer transition-colors"
              >
                Tutup
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CASE 2 UNLOCK MODAL (Requires 2 Stars) */}
      <AnimatePresence>
        {showCase2UnlockModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowCase2UnlockModal(false)}
            className="absolute inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm bg-[#0f172a] border border-amber-500/45 rounded-2xl p-6 shadow-2xl flex flex-col items-center text-center gap-4 text-slate-100"
            >
              <div className="w-14 h-14 rounded-2xl bg-slate-900 border border-amber-500/40 flex items-center justify-center text-amber-400">
                <Star className="w-7 h-7 fill-amber-400 text-amber-400" />
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-amber-400">
                  Kasus Berikutnya
                </p>
                <h3 className="font-display text-xl font-extrabold text-white">
                  Buka Kasus 2 dengan {CASE_2_UNLOCK_STARS} Bintang?
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Untuk melanjutkan ke Kasus 2 membutuhkan {CASE_2_UNLOCK_STARS}★. Seluruh polaroid Kasus 1 di papan akan dicopot karena memulai penyelidikan baru dari nol.
                </p>
                {stars < CASE_2_UNLOCK_STARS && (
                  <p className="text-xs font-semibold text-rose-300 pt-1">
                    Bintang saat ini: {stars}★ (kurang {CASE_2_UNLOCK_STARS - stars}★). Mainkan TKP untuk mengumpulkan bintang!
                  </p>
                )}
              </div>

              <div className="w-full grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowCase2UnlockModal(false)}
                  className="py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs cursor-pointer transition-colors"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={stars < CASE_2_UNLOCK_STARS}
                  onClick={() => {
                    const res = unlockCase2WithStars();
                    if (res.ok) {
                      setShowCase2UnlockModal(false);
                      setShowCase2ComingSoonModal(true);
                    }
                  }}
                  className={`py-2.5 rounded-xl font-extrabold text-xs flex items-center justify-center gap-1.5 transition-colors ${
                    stars >= CASE_2_UNLOCK_STARS
                      ? 'bg-orange-500 hover:bg-orange-400 text-slate-950 cursor-pointer'
                      : 'bg-slate-800 border border-slate-700 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <span>Lanjut ({CASE_2_UNLOCK_STARS}★)</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CASE 2 COMING SOON MODAL */}
      <AnimatePresence>
        {showCase2ComingSoonModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowCase2ComingSoonModal(false)}
            className="absolute inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm bg-[#0f172a] border border-amber-500/45 rounded-2xl p-6 shadow-2xl flex flex-col items-center text-center gap-4 text-slate-100"
            >
              <div className="w-14 h-14 rounded-2xl bg-slate-900 border border-amber-500/40 flex items-center justify-center text-amber-400">
                <Clock className="w-7 h-7" />
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-amber-400">
                  Kasus 2
                </p>
                <h3 className="font-display text-xl font-extrabold text-white">
                  Akan Segera Datang!
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Kasus 2 sudah resmi terbuka dan papan penyelidikan telah dibersihkan. Kasus 2 akan segera hadir pada pembaruan berikutnya!
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowCase2ComingSoonModal(false)}
                className="w-full py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-extrabold text-xs cursor-pointer transition-colors"
              >
                Mengerti
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ERROR BANNER TOAST */}
      <AnimatePresence>
        {errorBanner && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="absolute bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-rose-950/95 border border-rose-500/70 text-rose-100 text-xs font-bold shadow-2xl flex items-center gap-3"
          >
            <span>{errorBanner}</span>
            <button
              type="button"
              onClick={clearError}
              className="text-rose-300 hover:text-white cursor-pointer"
              aria-label="Tutup pesan"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
