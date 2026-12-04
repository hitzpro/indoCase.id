import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LogOut,
  X,
  Loader2,
  AlertTriangle,
  Eye,
  Zap,
  Coins,
  Sparkles,
} from 'lucide-react';
import { CASE_DATA, GAME_CONFIG, useGameStore } from '../../game/store';
import { getGameplayItemDef } from '../../game/economy';
import {
  getCollectedStoryKeys,
  selectTargetItemsForTier,
} from '../../game/progress';
import {
  calculateFindPoints,
  calculateForwardSpeedBonus,
  resetMultiplierOnPenalty,
} from '../../game/score';
import { calculateStarFillPercentages } from '../../game/stars';
import { gameAudio } from '../../game/audio';
import type { GameplayItemId, SceneItem, TkpSessionSummary } from '../../types/game';
import {
  CHARACTER_PORTRAITS,
  SCENE_BG_TKP_A,
  SCENE_BG_TKP_B,
  SCENE_BG_TKP_C,
} from '../assets';
import { getSceneOverlaySrc, SceneItemSprite } from '../components/SceneItemSprites';
import { PartialStar } from '../components/PartialStar';

type SceneItemData = SceneItem;

interface FloatingPopup {
  id: number;
  xPercent: number;
  yPercent: number;
  text: string;
  isError?: boolean;
}

export const TkpSceneScreen: React.FC = () => {
  const activeSceneId = useGameStore((s) => s.activeSceneId ?? 'tkp-1');
  const selectedTier = useGameStore((s) => s.selectedTier);
  const selectedPartnerId = useGameStore((s) => s.selectedPartnerId);
  const economyUnlocked = useGameStore((s) => s.economyUnlocked);
  const recordTkpCompletion = useGameStore((s) => s.recordTkpCompletion);
  const returnToBoardFromTkp = useGameStore((s) => s.returnToBoardFromTkp);
  const markPartnerCooldown = useGameStore((s) => s.markPartnerCooldown);

  const activeItemRef = useRef<GameplayItemId | null>(
    useGameStore.getState().activeTkpItemId
  );
  const activeItemId = activeItemRef.current;
  const activeItemDef = activeItemId ? getGameplayItemDef(activeItemId) : null;

  const activeScene = useMemo(
    () => CASE_DATA.scenes?.[activeSceneId] ?? CASE_DATA.scene,
    [activeSceneId]
  );
  const activeSceneBg =
    activeSceneId === 'tkp-3'
      ? SCENE_BG_TKP_C
      : activeSceneId === 'tkp-2'
      ? SCENE_BG_TKP_B
      : SCENE_BG_TKP_A;

  // Snapshot collected story keys at session start so collected evidence does not respawn
  const initialEvidenceStatesRef = useRef(useGameStore.getState().evidenceStates);
  const collectedStoryKeysAtStart = useMemo(
    () => getCollectedStoryKeys(initialEvidenceStatesRef.current, CASE_DATA),
    []
  );

  // Target items for this session (already-collected story evidence excluded)
  const sessionTargets = useMemo(
    () =>
      selectTargetItemsForTier(
        selectedTier,
        CASE_DATA,
        GAME_CONFIG,
        initialEvidenceStatesRef.current,
        activeSceneId
      ),
    [selectedTier, activeSceneId]
  );

  // Max 4 active items shown in flex list at once; ONLY these 4 are clickable
  const [activeSlotIds, setActiveSlotIds] = useState<string[]>(() =>
    sessionTargets.slice(0, 4).map((i) => i.id)
  );
  const [queueIds, setQueueIds] = useState<string[]>(() =>
    sessionTargets.slice(4).map((i) => i.id)
  );
  const [foundIds, setFoundIds] = useState<string[]>([]);

  const effectiveConfig = useMemo(
    () =>
      selectedPartnerId === 'lissio'
        ? {
            ...GAME_CONFIG,
            economy: {
              ...GAME_CONFIG.economy,
              multiplier: {
                ...GAME_CONFIG.economy.multiplier,
                comboWindowMs: GAME_CONFIG.economy.multiplier.comboWindowMs + 1500,
              },
            },
          }
        : GAME_CONFIG,
    [selectedPartnerId]
  );

  const [scoreX6Active, setScoreX6Active] = useState(
    () => activeItemId === 'score_x6'
  );
  const initialCombo =
    activeItemId === 'score_x6'
      ? 6
      : selectedPartnerId === 'tegy'
      ? 3
      : GAME_CONFIG.economy.multiplier.min;

  const [itemScore, setItemScore] = useState(0);
  const [multiplier, setMultiplier] = useState(initialCombo);
  const [maxMultiplier, setMaxMultiplier] = useState(initialCombo);
  const [lastFindAt, setLastFindAt] = useState<number | null>(null);
  const [comboProgress, setComboProgress] = useState(
    activeItemId === 'score_x6' ? 1 : 0
  );
  const [wrongClicks, setWrongClicks] = useState(0);

  // Forward-counting timer (seconds elapsed)
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timerPausedUntil, setTimerPausedUntil] = useState(0);
  const [comboLockedUntil, setComboLockedUntil] = useState(0);

  // Only the 1 selected partner is available in-game (1 assistance per session)
  const [helperUsed, setHelperUsed] = useState(false);
  const [highlightedItem, setHighlightedItem] = useState<{
    id: string;
    color: string;
  } | null>(null);

  // Idle wiggle hint (after 10-15s with no finds, wiggle 1 random active item for 1s)
  const [wigglingItemId, setWigglingItemId] = useState<string | null>(null);
  const [idleCycle, setIdleCycle] = useState(0);

  // Item list hover preview with loading state
  const [hoveredListItemId, setHoveredListItemId] = useState<string | null>(null);
  const [previewLoaded, setPreviewLoaded] = useState(false);

  // Exit confirmation modal
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  // Clue scanning & Petunjuk Baru modal
  const [scanningItem, setScanningItem] = useState<SceneItemData | null>(null);
  const [clueModalItem, setClueModalItem] = useState<SceneItemData | null>(null);
  const scanTimerRef = useRef<number | null>(null);

  const [popups, setPopups] = useState<FloatingPopup[]>([]);
  const [conclusion, setConclusion] = useState<TkpSessionSummary | null>(null);

  const sceneContainerRef = useRef<HTMLDivElement>(null);
  const finishedRef = useRef(false);

  const isInteractionPaused = Boolean(
    conclusion || showExitConfirm || scanningItem || clueModalItem
  );

  useEffect(() => {
    return () => {
      if (scanTimerRef.current !== null) {
        window.clearTimeout(scanTimerRef.current);
      }
    };
  }, []);

  // Hover preview loading timer (Vision item makes preview instant at 0ms)
  useEffect(() => {
    if (!hoveredListItemId) {
      setPreviewLoaded(false);
      return;
    }
    if (activeItemId === 'vision') {
      setPreviewLoaded(true);
      return;
    }
    setPreviewLoaded(false);
    const timer = window.setTimeout(() => {
      setPreviewLoaded(true);
    }, 260);
    return () => window.clearTimeout(timer);
  }, [hoveredListItemId, activeItemId]);

  // Idle wiggle timer: triggers after 10-15s without finding an item
  useEffect(() => {
    if (isInteractionPaused || activeSlotIds.length === 0) return;

    const delayMs = 10000 + Math.floor(Math.random() * 5000);
    let clearWiggleTimer: number | undefined;

    const idleTimer = window.setTimeout(() => {
      const randomTargetId =
        activeSlotIds[Math.floor(Math.random() * activeSlotIds.length)];
      setWigglingItemId(randomTargetId);

      clearWiggleTimer = window.setTimeout(() => {
        setWigglingItemId(null);
        setIdleCycle((c) => c + 1);
      }, 1000);
    }, delayMs);

    return () => {
      window.clearTimeout(idleTimer);
      if (clearWiggleTimer !== undefined) {
        window.clearTimeout(clearWiggleTimer);
      }
    };
  }, [foundIds.length, activeSlotIds, isInteractionPaused, idleCycle]);

  // Forward timer + combo bar tick
  useEffect(() => {
    if (isInteractionPaused) return;

    const secondInterval = window.setInterval(() => {
      const now = Date.now();
      if (now >= timerPausedUntil) {
        setElapsedSeconds((prev) => prev + 1);
      }
    }, 1000);

    const fastInterval = window.setInterval(() => {
      const now = Date.now();
      const isComboLocked = scoreX6Active || now < comboLockedUntil;
      if (isComboLocked) {
        setComboProgress(1);
        return;
      }
      if (lastFindAt !== null) {
        const elapsed = now - lastFindAt;
        const win = effectiveConfig.economy.multiplier.comboWindowMs;
        if (elapsed >= win) {
          setComboProgress(0);
          setMultiplier(GAME_CONFIG.economy.multiplier.min);
        } else {
          setComboProgress(1 - elapsed / win);
        }
      } else {
        setComboProgress(0);
      }
    }, 100);

    return () => {
      window.clearInterval(secondInterval);
      window.clearInterval(fastInterval);
    };
  }, [
    isInteractionPaused,
    lastFindAt,
    timerPausedUntil,
    comboLockedUntil,
    scoreX6Active,
    effectiveConfig,
  ]);

  // Complete session when all target items found (wait until clue scan & modal close)
  useEffect(() => {
    if (finishedRef.current || conclusion || scanningItem || clueModalItem) return;
    if (foundIds.length > 0 && foundIds.length >= sessionTargets.length) {
      finishedRef.current = true;
      const rawSpeed = calculateForwardSpeedBonus(elapsedSeconds, GAME_CONFIG);
      const speedBonus = Math.round(
        rawSpeed * (selectedPartnerId === 'tear' ? 1.25 : 1)
      );
      const partnerAssistBonus = helperUsed ? 0 : 10000;
      const itemBonus = 0;
      const collectedStoryKeys = sessionTargets
        .filter((item) => foundIds.includes(item.id) && item.storyKey)
        .map((item) => item.storyKey as string);

      const timer = window.setTimeout(() => {
        const summary = recordTkpCompletion(
          {
            tierStar: selectedTier,
            itemScore,
            speedBonus,
            partnerAssistBonus,
            itemBonus,
            foundCount: foundIds.length,
            totalCount: sessionTargets.length,
            wrongClicks,
            maxMultiplier,
            elapsedSeconds,
          },
          collectedStoryKeys
        );
        setConclusion(summary);
      }, 450);

      return () => window.clearTimeout(timer);
    }
  }, [
    foundIds,
    sessionTargets,
    elapsedSeconds,
    itemScore,
    helperUsed,
    wrongClicks,
    maxMultiplier,
    selectedTier,
    selectedPartnerId,
    recordTkpCompletion,
    conclusion,
    scanningItem,
    clueModalItem,
  ]);

  const spawnPopup = (
    clientX: number,
    clientY: number,
    text: string,
    isError = false
  ) => {
    const el = sceneContainerRef.current;
    const rect = el?.getBoundingClientRect();
    if (!el || !rect || rect.width === 0 || rect.height === 0) return;

    const isRotated90CW = el.clientWidth > el.clientHeight && rect.height > rect.width;
    const xPercent = isRotated90CW
      ? ((clientY - rect.top) / rect.height) * 100
      : ((clientX - rect.left) / rect.width) * 100;
    const yPercent = isRotated90CW
      ? (1 - (clientX - rect.left) / rect.width) * 100
      : ((clientY - rect.top) / rect.height) * 100;

    const id = Date.now() + Math.random();
    setPopups((prev) => [...prev, { id, xPercent, yPercent, text, isError }]);
    window.setTimeout(() => {
      setPopups((prev) => prev.filter((p) => p.id !== id));
    }, 850);
  };

  const finalizeFoundItem = (
    itemId: string,
    clientX?: number,
    clientY?: number
  ) => {
    const now = Date.now();
    const res = scoreX6Active
      ? {
          nextMultiplier: 6,
          pointsAwarded: GAME_CONFIG.economy.baseItemPoints * 6,
        }
      : calculateFindPoints(multiplier, lastFindAt, now, effectiveConfig);
    const awardedPoints = Math.round(
      res.pointsAwarded * (selectedPartnerId === 'gheeia' ? 1.2 : 1)
    );
    const rate = 0.94 + (res.nextMultiplier - 2) * 0.08;
    gameAudio.playSfx('found', rate);

    setFoundIds((prev) => (prev.includes(itemId) ? prev : [...prev, itemId]));
    setItemScore((prev) => prev + awardedPoints);
    setMultiplier(res.nextMultiplier);
    setMaxMultiplier((prev) => Math.max(prev, res.nextMultiplier));
    setLastFindAt(now);
    setComboProgress(1);
    setWigglingItemId(null);

    if (highlightedItem?.id === itemId) {
      setHighlightedItem(null);
    }
    if (hoveredListItemId === itemId) {
      setHoveredListItemId(null);
    }

    // Replace found item in its flex slot with the next item from queue
    setActiveSlotIds((prevActive) => {
      const nextQueue = [...queueIds];
      const replacement = nextQueue.shift();
      setQueueIds(nextQueue);
      if (replacement) {
        return prevActive.map((id) => (id === itemId ? replacement : id));
      }
      return prevActive.filter((id) => id !== itemId);
    });

    if (clientX !== undefined && clientY !== undefined) {
      spawnPopup(
        clientX,
        clientY,
        `+${awardedPoints.toLocaleString('id-ID')} (×${res.nextMultiplier})`
      );
    }
  };

  const collectActiveItem = (
    itemId: string,
    clientX?: number,
    clientY?: number
  ) => {
    if (finishedRef.current || isInteractionPaused) return;
    if (!activeSlotIds.includes(itemId) || foundIds.includes(itemId)) return;

    const targetItem =
      sessionTargets.find((item) => item.id === itemId) ??
      activeScene.items.find((item) => item.id === itemId);

    // Clue items trigger a 1.5s forensic scanning frame followed by the Petunjuk Baru modal
    if (targetItem?.storyKey) {
      gameAudio.playSfx('star');
      setWigglingItemId(null);
      if (highlightedItem?.id === itemId) {
        setHighlightedItem(null);
      }
      if (hoveredListItemId === itemId) {
        setHoveredListItemId(null);
      }
      setScanningItem(targetItem);

      scanTimerRef.current = window.setTimeout(() => {
        scanTimerRef.current = null;
        finalizeFoundItem(itemId, clientX, clientY);
        setScanningItem(null);
        setClueModalItem(targetItem);
      }, 1500);
      return;
    }

    finalizeFoundItem(itemId, clientX, clientY);
  };

  const handleCloseClueModal = () => {
    setClueModalItem(null);
    if (lastFindAt !== null) {
      setLastFindAt(Date.now());
      setComboProgress(1);
    }
  };

  const handleSceneItemClick = (
    e: React.MouseEvent<SVGPolygonElement>,
    itemId: string
  ) => {
    e.stopPropagation();
    if (finishedRef.current || isInteractionPaused) return;

    // ONLY items currently displayed in the 4-slot flex list can be collected!
    if (!activeSlotIds.includes(itemId)) {
      handleMissClick(e.clientX, e.clientY);
      return;
    }

    collectActiveItem(itemId, e.clientX, e.clientY);
  };

  const handleMissClick = (clientX: number, clientY: number) => {
    if (finishedRef.current || isInteractionPaused) return;
    gameAudio.playSfx('wrong');
    setWrongClicks((prev) => prev + 1);
    if (scoreX6Active) {
      setScoreX6Active(false);
    }
    if (scoreX6Active || Date.now() >= comboLockedUntil) {
      setMultiplier(resetMultiplierOnPenalty(GAME_CONFIG));
      setLastFindAt(null);
      setComboProgress(0);
    }
    spawnPopup(clientX, clientY, 'Bukan!', true);
  };

  const handleUsePartnerAssist = () => {
    if (finishedRef.current || isInteractionPaused) return;
    if (helperUsed || activeSlotIds.length === 0) return;

    gameAudio.playSfx('star');
    setHelperUsed(true);
    markPartnerCooldown(selectedPartnerId);

    const targetId = activeSlotIds[0];

    if (selectedPartnerId === 'ferdy') {
      setHighlightedItem({ id: targetId, color: '#f59e0b' });
      window.setTimeout(() => setHighlightedItem(null), 3500);
    } else if (selectedPartnerId === 'gheeia') {
      setHighlightedItem({ id: targetId, color: '#38bdf8' });
      window.setTimeout(() => setHighlightedItem(null), 4000);
    } else if (selectedPartnerId === 'tear') {
      setTimerPausedUntil(Date.now() + 6000);
    } else if (selectedPartnerId === 'tegy') {
      setComboLockedUntil(Date.now() + 8000);
      setLastFindAt(Date.now());
      setComboProgress(1);
    } else if (selectedPartnerId === 'lissio') {
      collectActiveItem(targetId);
    }
  };

  const activeItems = activeSlotIds
    .map((id) => sessionTargets.find((item) => item.id === id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const visibleSceneItems = useMemo(
    () =>
      activeScene.items.filter(
        (item) =>
          !(item.storyKey && collectedStoryKeysAtStart.has(item.storyKey))
      ),
    [activeScene.items, collectedStoryKeysAtStart]
  );

  const selectedPartner =
    CASE_DATA.characters.find((c) => c.id === selectedPartnerId) ??
    CASE_DATA.characters[0];

  const liveSpeedBonus = Math.round(
    calculateForwardSpeedBonus(elapsedSeconds, GAME_CONFIG) *
      (selectedPartnerId === 'tear' ? 1.25 : 1)
  );
  const mins = Math.floor(elapsedSeconds / 60);
  const secs = elapsedSeconds % 60;
  const isTimerPaused = Date.now() < timerPausedUntil;
  const isComboLocked = Date.now() < comboLockedUntil;
  const isMaxCombo = multiplier >= GAME_CONFIG.economy.multiplier.max;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="relative flex-1 w-full h-full flex flex-col bg-[#06090f] overflow-hidden select-none"
    >
      {/* GAMEPLAY HEADER: Left 80% (Score & Combo without icons) | Right 20% (Timer without clock icon) */}
      <div className="h-12 shrink-0 flex items-center bg-[#0b111d] border-b border-slate-800/90">
        {/* Left 80% */}
        <div className="w-[80%] h-full px-4 flex items-center justify-between gap-4 border-r border-slate-800">
          <div className="flex items-center gap-6">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-slate-400 leading-none">
                Skor
              </p>
              <p className="text-sm sm:text-base font-extrabold font-mono-tabular text-amber-300 leading-tight mt-0.5">
                {itemScore.toLocaleString('id-ID')}
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] uppercase tracking-wider text-slate-400">
                  Combo
                </span>
                <span
                  className={`px-2 py-0.5 rounded font-mono-tabular text-xs font-extrabold ${
                    isMaxCombo
                      ? 'bg-amber-500 text-slate-950 animate-pulse shadow-[0_0_12px_rgba(245,158,11,0.65)]'
                      : isComboLocked
                      ? 'bg-sky-500/25 text-sky-300 border border-sky-400/50'
                      : 'bg-orange-500/20 text-orange-300 border border-orange-500/35'
                  }`}
                >
                  ×{multiplier}
                </span>
              </div>

              <div className="w-24 sm:w-32 h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className={`h-full transition-all duration-100 ${
                    isMaxCombo
                      ? 'bg-amber-400 animate-pulse'
                      : isComboLocked
                      ? 'bg-sky-400'
                      : 'bg-orange-400'
                  }`}
                  style={{ width: `${Math.round(comboProgress * 100)}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {activeItemDef && (
              <span
                className={`hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-bold ${
                  activeItemDef.id === 'score_x6' && !scoreX6Active
                    ? 'bg-slate-800 border-slate-700 text-slate-400 line-through'
                    : 'bg-amber-500/15 border-amber-400/50 text-amber-300'
                }`}
                title={activeItemDef.benefit}
              >
                {activeItemDef.id === 'vision' ? (
                  <Eye className="w-3 h-3" />
                ) : activeItemDef.id === 'score_x6' ? (
                  <Zap className="w-3 h-3" />
                ) : activeItemDef.id === 'double_coins' ? (
                  <Coins className="w-3 h-3" />
                ) : (
                  <Sparkles className="w-3 h-3" />
                )}
                <span>{activeItemDef.name}</span>
              </span>
            )}
            <span className="text-xs font-mono-tabular text-slate-300">
              {foundIds.length} / {sessionTargets.length} benda
            </span>
            <button
              type="button"
              disabled={Boolean(scanningItem || clueModalItem)}
              onClick={() => setShowExitConfirm(true)}
              className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-300 text-xs flex items-center gap-1 cursor-pointer"
            >
              <LogOut className="w-3 h-3" />
              <span className="hidden sm:inline">Papan</span>
            </button>
          </div>
        </div>

        {/* Right 20%: Forward Timer (No clock icon; hide speed bonus when 0) */}
        <div className="w-[20%] h-full px-3 flex items-center justify-center bg-[#080d17]">
          <div className="text-center">
            <p
              className={`text-sm sm:text-base font-bold font-mono-tabular leading-none ${
                isTimerPaused ? 'text-sky-400' : 'text-slate-100'
              }`}
            >
              {mins.toString().padStart(2, '0')}:{secs.toString().padStart(2, '0')}
            </p>
            {(isTimerPaused || liveSpeedBonus > 0) && (
              <p className="text-[10px] font-mono-tabular text-emerald-400/90 mt-0.5">
                {isTimerPaused
                  ? 'Dijeda 6d'
                  : `+${Math.round(liveSpeedBonus / 1000)}rb cepat`}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* MAIN SCENE CANVAS: No shake on miss; excludes already-collected evidence */}
      <div className="flex-1 min-h-0 flex items-center justify-center bg-[#04070c] p-1">
        <div
          ref={sceneContainerRef}
          onClick={(e) => handleMissClick(e.clientX, e.clientY)}
          className="relative aspect-video h-full max-w-full max-h-full overflow-hidden rounded-lg border border-slate-800 cursor-crosshair"
        >
          <img
            src={activeSceneBg}
            alt={activeScene.name}
            referrerPolicy="no-referrer"
            draggable={false}
            className="w-full h-full object-cover pointer-events-none"
          />

          <svg
            viewBox={`0 0 ${activeScene.width} ${activeScene.height}`}
            className="absolute inset-0 w-full h-full"
          >
            {visibleSceneItems.map((item) => {
              const isFound = foundIds.includes(item.id);
              const isHighlighted = highlightedItem?.id === item.id;
              const isWiggling = wigglingItemId === item.id;
              const isScanning = scanningItem?.id === item.id;
              const cx = item.x + item.width / 2;
              const cy = item.y + item.height / 2;

              return (
                <g
                  key={item.id}
                  style={{
                    opacity: isFound ? 0 : 1,
                    transition: 'opacity 280ms ease-out',
                    pointerEvents: isFound ? 'none' : 'auto',
                  }}
                >
                  <g>
                    {isWiggling && (
                      <animateTransform
                        attributeName="transform"
                        type="rotate"
                        values={`0 ${cx} ${cy}; -9 ${cx} ${cy}; 9 ${cx} ${cy}; -7 ${cx} ${cy}; 7 ${cx} ${cy}; 0 ${cx} ${cy}`}
                        dur="0.32s"
                        repeatCount="indefinite"
                      />
                    )}
                    <g
                      style={{
                        filter: isScanning
                          ? 'drop-shadow(0px 0px 16px rgba(34,211,238,0.95))'
                          : isWiggling
                          ? 'drop-shadow(0px 0px 14px rgba(251,191,36,0.9))'
                          : undefined,
                      }}
                    >
                      <image
                        href={getSceneOverlaySrc(item.spriteKey)}
                        x={0}
                        y={0}
                        width={activeScene.width}
                        height={activeScene.height}
                        preserveAspectRatio="none"
                        style={{ pointerEvents: 'none' }}
                      />
                    </g>
                  </g>

                  {isHighlighted && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={Math.max(item.width, item.height) * 0.62}
                      fill="none"
                      stroke={highlightedItem.color}
                      strokeWidth="6"
                      strokeDasharray="14 8"
                    >
                      <animateTransform
                        attributeName="transform"
                        type="rotate"
                        from={`0 ${cx} ${cy}`}
                        to={`360 ${cx} ${cy}`}
                        dur="3s"
                        repeatCount="indefinite"
                      />
                    </circle>
                  )}
                </g>
              );
            })}

            {/* Clickable hitboxes: inactive items first, active 4-slot targets on top so they are never blocked */}
            {visibleSceneItems
              .filter(
                (item) =>
                  !foundIds.includes(item.id) && !activeSlotIds.includes(item.id)
              )
              .map((item) => (
                <polygon
                  key={`hit-bg-${item.id}`}
                  points={item.polygon.map(([px, py]) => `${px},${py}`).join(' ')}
                  fill="transparent"
                  className="cursor-pointer"
                  onClick={(e) => handleSceneItemClick(e, item.id)}
                />
              ))}

            {visibleSceneItems
              .filter(
                (item) =>
                  !foundIds.includes(item.id) && activeSlotIds.includes(item.id)
              )
              .map((item) => (
                <polygon
                  key={`hit-active-${item.id}`}
                  points={item.polygon.map(([px, py]) => `${px},${py}`).join(' ')}
                  fill="transparent"
                  className="cursor-pointer"
                  onClick={(e) => handleSceneItemClick(e, item.id)}
                />
              ))}

            {/* 1.5s Forensic Scanning Frame Overlay for Clue Items */}
            {scanningItem && (() => {
              const pad = 22;
              const fx = Math.max(8, scanningItem.x - pad);
              const fy = Math.max(8, scanningItem.y - pad);
              const fw = scanningItem.width + pad * 2;
              const fh = scanningItem.height + pad * 2;
              const corner = 20;
              const labelY = fy > 56 ? fy - 14 : fy + fh + 26;

              return (
                <g className="pointer-events-none">
                  <rect
                    x={fx}
                    y={fy}
                    width={fw}
                    height={fh}
                    rx={8}
                    fill="rgba(34,211,238,0.14)"
                    stroke="rgba(34,211,238,0.55)"
                    strokeWidth="2.5"
                  />
                  {/* Sweeping laser scan line */}
                  <line
                    x1={fx + 4}
                    y1={fy + 4}
                    x2={fx + fw - 4}
                    y2={fy + 4}
                    stroke="#22d3ee"
                    strokeWidth="4"
                    strokeLinecap="round"
                  >
                    <animateTransform
                      attributeName="transform"
                      type="translate"
                      values={`0 0; 0 ${fh - 8}; 0 0`}
                      dur="0.85s"
                      repeatCount="indefinite"
                    />
                  </line>
                  {/* Four cyan corner brackets */}
                  <path
                    d={`
                      M ${fx} ${fy + corner} L ${fx} ${fy} L ${fx + corner} ${fy}
                      M ${fx + fw - corner} ${fy} L ${fx + fw} ${fy} L ${fx + fw} ${fy + corner}
                      M ${fx + fw} ${fy + fh - corner} L ${fx + fw} ${fy + fh} L ${fx + fw - corner} ${fy + fh}
                      M ${fx + corner} ${fy + fh} L ${fx} ${fy + fh} L ${fx} ${fy + fh - corner}
                    `}
                    fill="none"
                    stroke="#67e8f9"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <rect
                    x={fx + fw / 2 - 78}
                    y={labelY - 19}
                    width={156}
                    height={26}
                    rx={6}
                    fill="rgba(8,14,26,0.92)"
                    stroke="#22d3ee"
                    strokeWidth="2"
                  />
                  <text
                    x={fx + fw / 2}
                    y={labelY - 2}
                    textAnchor="middle"
                    fill="#67e8f9"
                    fontSize="14"
                    fontWeight="700"
                    fontFamily="monospace"
                    letterSpacing="1.5"
                  >
                    MEMINDAI...
                  </text>
                </g>
              );
            })()}
          </svg>

          {/* Floating Score / Red X Miss Popups */}
          <AnimatePresence>
            {popups.map((popup) => (
              <motion.div
                key={popup.id}
                initial={{ opacity: 0, y: 0, scale: 0.85 }}
                animate={{ opacity: 1, y: -24, scale: 1 }}
                exit={{ opacity: 0, y: -38 }}
                transition={{ duration: 0.42 }}
                style={{ left: `${popup.xPercent}%`, top: `${popup.yPercent}%` }}
                className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1 rounded text-xs font-bold font-mono-tabular whitespace-nowrap shadow-lg flex items-center gap-1 ${
                  popup.isError
                    ? 'bg-rose-950/95 text-rose-200 border border-rose-600'
                    : 'bg-amber-500 text-slate-950'
                }`}
              >
                {popup.isError && <X className="w-3.5 h-3.5 text-rose-400 stroke-[3]" />}
                <span>{popup.text}</span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* GAMEPLAY FOOTER: Left 22% (Only Selected Partner) | Right 78% (Max 4 One-Line Items + Hover Preview) */}
      <footer className="relative h-20 shrink-0 bg-[#0b111d] border-t border-slate-800/90 flex items-stretch">
        {/* Left 22%: Selected Partner Only */}
        <div className="w-[22%] px-3 py-2 border-r border-slate-800 flex items-center gap-2.5 min-w-0">
          <img
            src={CHARACTER_PORTRAITS[selectedPartner.id]}
            alt={selectedPartner.name}
            referrerPolicy="no-referrer"
            className="w-11 h-11 rounded-lg object-cover border border-amber-500/50 shrink-0"
          />
          <div className="flex-1 min-w-0 flex flex-col justify-center gap-1">
            <p className="text-[11px] font-bold text-slate-200 truncate">
              {selectedPartner.name}
            </p>
            <button
              type="button"
              disabled={helperUsed}
              onClick={handleUsePartnerAssist}
              title={selectedPartner.assistDesc}
              className={`px-2 py-1 rounded text-[10px] sm:text-[11px] font-bold truncate transition-colors ${
                helperUsed
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  : 'bg-orange-500 hover:bg-orange-400 text-slate-950 cursor-pointer'
              }`}
            >
              {helperUsed
                ? 'Terpakai (0/1)'
                : `${selectedPartner.assistName} (1/1)`}
            </button>
          </div>
        </div>

        {/* Right 78%: Flex List of Max 4 Active Target Items (One-liner, no ellipsis, hover preview) */}
        <div className="w-[78%] px-3 py-2.5 flex items-center justify-around gap-2 sm:gap-3 min-w-0">
          {activeItems.length === 0 ? (
            <span className="text-xs font-semibold text-emerald-400">
              Semua barang target ditemukan!
            </span>
          ) : (
            activeItems.slice(0, 4).map((item) => {
              const isHovered = hoveredListItemId === item.id;
              return (
                <div
                  key={item.id}
                  onMouseEnter={() => setHoveredListItemId(item.id)}
                  onMouseLeave={() => setHoveredListItemId(null)}
                  className="relative flex-1 h-full rounded-lg bg-[#121c2e] hover:bg-[#182640] border border-slate-700/85 hover:border-amber-500/60 px-2 flex items-center justify-center text-center shadow-inner transition-colors cursor-default"
                >
                  {/* Floating Hover Preview Popover with Loading State */}
                  <AnimatePresence>
                    {isHovered && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.92 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.94 }}
                        transition={{ duration: 0.15 }}
                        className="pointer-events-none absolute bottom-full mb-2.5 left-1/2 -translate-x-1/2 z-40 w-36 p-2.5 rounded-xl bg-[#090f1b]/95 border border-amber-500/50 shadow-2xl flex flex-col items-center justify-center gap-1.5"
                      >
                        {!previewLoaded ? (
                          <div className="h-16 flex flex-col items-center justify-center gap-1.5 text-slate-400">
                            <Loader2 className="w-5 h-5 animate-spin text-amber-400" />
                            <span className="text-[10px] font-medium">
                              Memuat bentuk...
                            </span>
                          </div>
                        ) : (
                          <>
                            <div className="w-14 h-14 p-1 rounded-lg bg-slate-900/90 border border-slate-700 flex items-center justify-center">
                              <SceneItemSprite
                                spriteKey={item.spriteKey}
                                className="w-full h-full"
                              />
                            </div>
                            <span className="text-[10px] font-bold text-slate-200 whitespace-nowrap">
                              {item.label}
                            </span>
                          </>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <span
                    className={`text-[10px] sm:text-xs font-semibold leading-none whitespace-nowrap ${
                      item.storyKey ? 'text-amber-300' : 'text-slate-100'
                    }`}
                  >
                    {item.label}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </footer>

      {/* PETUNJUK BARU MODAL */}
      <AnimatePresence>
        {clueModalItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-black/82 backdrop-blur-sm flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 14 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-sm bg-[#0f172a] border border-cyan-500/45 rounded-3xl p-6 shadow-[0_24px_70px_rgba(0,0,0,0.92)] flex flex-col items-center text-center gap-4 text-slate-100"
            >
              <h3 className="font-display text-xl sm:text-2xl font-extrabold text-cyan-300 tracking-wide">
                Petunjuk Baru
              </h3>

              <div className="w-32 h-32 rounded-2xl bg-[#090f1b] border border-cyan-500/35 p-4 flex items-center justify-center shadow-inner">
                <SceneItemSprite
                  spriteKey={clueModalItem.spriteKey}
                  className="w-full h-full"
                />
              </div>

              <p className="text-base sm:text-lg font-bold text-white">
                {clueModalItem.label}
              </p>

              <button
                type="button"
                onClick={handleCloseClueModal}
                className="w-full py-3 rounded-2xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-extrabold text-sm tracking-wide uppercase shadow-[0_8px_20px_rgba(249,115,22,0.35)] transition-all cursor-pointer"
              >
                Lanjutkan
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CONFIRM EXIT MODAL (Energy wasted warning) */}
      <AnimatePresence>
        {showExitConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-6"
            onClick={() => setShowExitConfirm(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm bg-[#0f172a] border border-rose-500/40 rounded-2xl p-5 shadow-2xl space-y-4 text-center text-slate-100"
            >
              <AlertTriangle className="w-9 h-9 text-amber-400 mx-auto" />
              <div className="space-y-1.5">
                <h3 className="font-display text-lg font-bold text-white">
                  Kembali ke Papan Kasus?
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Energi yang sudah dipakai untuk masuk TKP akan terbuang sia-sia dan progres olah TKP ini tidak disimpan.
                </p>
              </div>
              <div className="flex items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setShowExitConfirm(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold cursor-pointer"
                >
                  Lanjut Main
                </button>
                <button
                  type="button"
                  onClick={returnToBoardFromTkp}
                  className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
                >
                  Ya, Keluar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* END OF GAME: WIREFRAME CONCLUSION MODAL */}
      <AnimatePresence>
        {conclusion && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            className="absolute inset-0 z-50 bg-black/88 backdrop-blur-sm flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.38, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-xl bg-[#0f172a] border border-slate-700/85 rounded-3xl p-6 sm:p-7 shadow-[0_24px_70px_rgba(0,0,0,0.95)] space-y-5 text-slate-100"
            >
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                Penyelidikan Selesai
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-stretch">
                {/* Left Column: Stars + Total Score + Breakdown */}
                <div className="sm:col-span-8 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    {/* 5 Stars + New Star Label */}
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="flex items-center gap-1.5">
                        {calculateStarFillPercentages(
                          conclusion.cumulativeScore,
                          GAME_CONFIG
                        ).map((pct, idx) => (
                          <motion.div
                            key={idx}
                            initial={{ scale: 0, rotate: -15 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{ delay: 0.22 + idx * 0.08 }}
                          >
                            <PartialStar fillPercent={pct} className="w-7 h-7" />
                          </motion.div>
                        ))}
                      </div>
                      {conclusion.newlyEarnedStars > 0 && (
                        <span className="px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/40 text-[11px] font-bold text-amber-300">
                          +{conclusion.newlyEarnedStars} Bintang Baru!
                        </span>
                      )}
                    </div>

                    {/* Total Score + New High Score Label */}
                    <div className="flex flex-wrap items-baseline gap-3">
                      <span className="text-2xl sm:text-3xl font-extrabold font-mono-tabular text-amber-300">
                        {conclusion.score.toLocaleString('id-ID')}
                      </span>
                      {conclusion.isNewBestScore && (
                        <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-[11px] font-bold text-emerald-300">
                          Skor Tinggi Baru!
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Breakdown Table */}
                  <div className="space-y-2 pt-2 border-t border-slate-800 text-xs sm:text-sm">
                    <div className="flex items-center justify-between text-slate-300">
                      <span>Skor Temuan</span>
                      <span className="font-bold font-mono-tabular text-white">
                        {conclusion.itemScore.toLocaleString('id-ID')}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-slate-300">
                      <span>Waktu Bonus</span>
                      <span className="font-bold font-mono-tabular text-white">
                        {conclusion.speedBonus.toLocaleString('id-ID')}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-slate-300">
                      <span>Sisa Bantuan Partner</span>
                      <span className="font-bold font-mono-tabular text-white">
                        {conclusion.partnerAssistBonus.toLocaleString('id-ID')}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-slate-300">
                      <span>Item Terpakai</span>
                      <span className="font-bold font-mono-tabular text-white">
                        {conclusion.usedGameplayItemId
                          ? getGameplayItemDef(conclusion.usedGameplayItemId).name
                          : conclusion.itemBonus.toLocaleString('id-ID')}
                      </span>
                    </div>
                    {(economyUnlocked || conclusion.xpEarned > 0 || conclusion.coinsEarned > 0) && (
                      <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                        <span className="text-slate-300">Hadiah Investigasi</span>
                        <div className="flex items-center gap-2.5 font-mono-tabular font-extrabold">
                          <span className="text-sky-300">
                            +{conclusion.xpEarned.toLocaleString('id-ID')} XP
                          </span>
                          <span className="text-amber-300 flex items-center gap-1">
                            <Coins className="w-3.5 h-3.5 text-amber-400" />
                            +{conclusion.coinsEarned.toLocaleString('id-ID')}
                          </span>
                          {conclusion.leveledUpTo && (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/50 text-[10px] text-emerald-300">
                              Naik Lv.{conclusion.leveledUpTo}!
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Column: Partner Portrait */}
                <div className="sm:col-span-4 rounded-2xl overflow-hidden border border-amber-500/40 bg-[#090f1b] shadow-lg min-h-[170px]">
                  <img
                    src={CHARACTER_PORTRAITS[selectedPartner.id]}
                    alt={selectedPartner.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              </div>

              {conclusion.partnerBonusNote && (
                <p className="text-[11px] font-semibold text-amber-300/90 text-center">
                  {conclusion.partnerBonusNote}
                </p>
              )}

              <button
                type="button"
                onClick={returnToBoardFromTkp}
                className="w-full py-3.5 rounded-2xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-extrabold text-sm tracking-wide uppercase shadow-[0_8px_24px_rgba(249,115,22,0.35)] transition-all cursor-pointer"
              >
                KEMBALI KE PAPAN KASUS
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
