import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play } from 'lucide-react';
import { CASE_DATA, useGameStore } from '../../game/store';
import { gameAudio } from '../../game/audio';
import {
  CHARACTER_PORTRAITS,
  SCENE_BG_TKP_A,
  SCENE_BG_TKP_B,
  SCENE_BG_TKP_C,
} from '../assets';
import { ALL_SCENE_IMAGE_URLS } from '../components/SceneItemSprites';

type Phase = 'loading' | 'ready' | 'countdown';

// Keep decoded Image objects alive in memory so TkpSceneScreen renders immediately without lazy loading
const PRELOADED_IMAGE_CACHE = new Map<string, HTMLImageElement>();

function preloadAndDecodeImage(url: string): Promise<void> {
  if (PRELOADED_IMAGE_CACHE.has(url)) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';

    const finish = () => {
      PRELOADED_IMAGE_CACHE.set(url, img);
      if (typeof img.decode === 'function') {
        img.decode().catch(() => undefined).finally(resolve);
      } else {
        resolve();
      }
    };

    img.onload = finish;
    img.onerror = () => resolve();
    img.src = url;

    if (img.complete) {
      finish();
    }
  });
}

export const TkpCountdownScreen: React.FC = () => {
  const activeSceneId = useGameStore((s) => s.activeSceneId ?? 'tkp-1');
  const selectedPartnerId = useGameStore((s) => s.selectedPartnerId);
  const beginTkpGameplayAfterCountdown = useGameStore(
    (s) => s.beginTkpGameplayAfterCountdown
  );

  const activeScene = CASE_DATA.scenes?.[activeSceneId] ?? CASE_DATA.scene;
  const activeSceneBg =
    activeSceneId === 'tkp-3'
      ? SCENE_BG_TKP_C
      : activeSceneId === 'tkp-2'
      ? SCENE_BG_TKP_B
      : SCENE_BG_TKP_A;

  const [phase, setPhase] = useState<Phase>('loading');
  const [progress, setProgress] = useState(0);
  const [count, setCount] = useState(3);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    let cancelled = false;

    const urls = Array.from(
      new Set([
        activeSceneBg,
        CHARACTER_PORTRAITS[selectedPartnerId],
        ...ALL_SCENE_IMAGE_URLS,
      ])
    ).filter(Boolean);

    const total = Math.max(1, urls.length);
    let completed = 0;

    Promise.all(
      urls.map((url) =>
        preloadAndDecodeImage(url).then(() => {
          if (cancelled) return;
          completed += 1;
          setProgress(Math.round((completed / total) * 100));
        })
      )
    ).then(() => {
      if (cancelled) return;
      setProgress(100);
      const readyTimer = window.setTimeout(() => {
        if (!cancelled) {
          setPhase('ready');
        }
      }, 280);
      timersRef.current.push(readyTimer);
    });

    return () => {
      cancelled = true;
      for (const id of timersRef.current) {
        window.clearTimeout(id);
      }
      timersRef.current = [];
    };
  }, [activeSceneBg, selectedPartnerId]);

  const handleStartCountdown = () => {
    if (phase !== 'ready') return;
    setPhase('countdown');
    setCount(3);
    gameAudio.playSfx('click');

    const t1 = window.setTimeout(() => {
      gameAudio.playSfx('click');
      setCount(2);
    }, 850);
    const t2 = window.setTimeout(() => {
      gameAudio.playSfx('click');
      setCount(1);
    }, 1700);
    const t3 = window.setTimeout(() => {
      gameAudio.playSfx('star');
      beginTkpGameplayAfterCountdown();
    }, 2550);

    timersRef.current.push(t1, t2, t3);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="relative flex-1 w-full h-full overflow-hidden flex items-center justify-center bg-black select-none"
    >
      <img
        src={activeSceneBg}
        alt={activeScene.name}
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-50 blur-[2px] scale-105"
      />
      <div className="absolute inset-0 bg-black/60" />

      <div className="relative z-10 w-full max-w-md px-6 text-center space-y-5">
        <p className="text-xs sm:text-sm font-semibold tracking-[0.25em] uppercase text-amber-300">
          {activeScene.name}
        </p>

        <AnimatePresence mode="wait">
          {phase === 'loading' && (
            <motion.div
              key="loading"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
              className="space-y-3"
            >
              <div className="w-full h-3 rounded-full bg-slate-900/90 border border-slate-700/90 overflow-hidden shadow-inner">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-orange-400 transition-all duration-150 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-xs text-slate-300 font-mono-tabular">
                <span>Memuat aset TKP...</span>
                <span className="font-bold text-amber-300">{progress}%</span>
              </div>
            </motion.div>
          )}

          {phase === 'ready' && (
            <motion.div
              key="ready"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="space-y-3 pt-1"
            >
              <p className="text-xs text-emerald-300 font-semibold">
                Semua data lokasi & barang bukti siap (100%)
              </p>
              <button
                type="button"
                onClick={handleStartCountdown}
                className="mx-auto px-10 py-3.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-extrabold text-sm tracking-wide uppercase shadow-[0_0_28px_rgba(245,158,11,0.5)] border border-amber-300/70 flex items-center gap-2.5 transition-all hover:scale-105 active:scale-95 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-slate-950" />
                <span>Periksa TKP</span>
              </button>
            </motion.div>
          )}

          {phase === 'countdown' && (
            <motion.div
              key="countdown"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-2"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={count}
                  initial={{ scale: 0.45, opacity: 0 }}
                  animate={{ scale: 1.05, opacity: 1 }}
                  exit={{ scale: 1.4, opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  className="font-display text-8xl sm:text-9xl font-extrabold text-amber-400 drop-shadow-[0_10px_28px_rgba(245,158,11,0.55)]"
                >
                  {count}
                </motion.div>
              </AnimatePresence>
              <p className="text-xs text-slate-300">Bersiap mencari barang bukti...</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

