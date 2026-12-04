import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BOARD_OFFICE_BG,
  CHARACTER_PORTRAITS,
  SCENE_BG_TKP_A,
  SUSPECT_PORTRAITS,
  VICTIM_BAMBANG_PORTRAIT,
} from '../assets';

interface SplashScreenProps {
  onComplete: () => void;
}

const COVER_PRELOAD_URLS: string[] = [
  SCENE_BG_TKP_A,
  BOARD_OFFICE_BG,
  VICTIM_BAMBANG_PORTRAIT,
  CHARACTER_PORTRAITS.ferdy,
  CHARACTER_PORTRAITS.tear,
  CHARACTER_PORTRAITS.gheeia,
  CHARACTER_PORTRAITS.lissio,
  CHARACTER_PORTRAITS.tegy,
  SUSPECT_PORTRAITS.suspect_sutardi,
  SUSPECT_PORTRAITS.suspect_kang_owi,
  SUSPECT_PORTRAITS.suspect_brando,
];

function preloadImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = src;
  });
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(8);
  const [statusLabel, setStatusLabel] = useState('Menyiapkan berkas investigasi...');

  useEffect(() => {
    let cancelled = false;
    const total = COVER_PRELOAD_URLS.length + 1;
    let loaded = 0;

    const bumpProgress = (label?: string) => {
      if (cancelled) return;
      loaded += 1;
      const pct = Math.min(96, Math.round((loaded / total) * 90) + 6);
      setProgress(pct);
      if (label) setStatusLabel(label);
    };

    const minDelayPromise = new Promise<void>((resolve) => {
      window.setTimeout(resolve, 1150);
    });

    const safetyTimeout = window.setTimeout(() => {
      if (!cancelled) {
        setProgress(100);
        setStatusLabel('Siap menyelidiki!');
        window.setTimeout(() => {
          if (!cancelled) onComplete();
        }, 220);
      }
    }, 4500);

    const fontsPromise =
      typeof document !== 'undefined' && 'fonts' in document
        ? document.fonts.ready.then(() => bumpProgress('Memuat tipografi & papan kasus...'))
        : Promise.resolve().then(() => bumpProgress());

    const imagesPromise = Promise.all(
      COVER_PRELOAD_URLS.map((url, idx) =>
        preloadImage(url).then(() => {
          if (idx === 2) bumpProgress('Memuat karakter & tim investigasi...');
          else if (idx === 7) bumpProgress('Memuat foto TKP & tersangka...');
          else bumpProgress();
        })
      )
    );

    Promise.all([minDelayPromise, fontsPromise, imagesPromise]).then(() => {
      if (cancelled) return;
      window.clearTimeout(safetyTimeout);
      setProgress(100);
      setStatusLabel('Investigasi siap dimulai');
      window.setTimeout(() => {
        if (!cancelled) onComplete();
      }, 280);
    });

    return () => {
      cancelled = true;
      window.clearTimeout(safetyTimeout);
    };
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="relative flex-1 w-full h-full bg-[#060911] flex flex-col items-center justify-center p-6 select-none overflow-hidden"
    >
      {/* Subtle Radial Warm Glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 44%, rgba(249,115,22,0.16) 0%, rgba(12,18,32,0.88) 52%, rgba(5,7,13,1) 100%)',
        }}
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex flex-col items-center text-center max-w-sm w-full"
      >
        {/* Ferdy App Emblem */}
        <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-3xl p-1 bg-gradient-to-br from-amber-400 via-orange-500 to-amber-700 shadow-[0_0_40px_rgba(249,115,22,0.4)]">
          <div className="w-full h-full rounded-[20px] overflow-hidden bg-[#090d14]">
            <img
              src="/pwa-192x192.png"
              alt="indoCase"
              className="w-full h-full object-cover object-top"
            />
          </div>
        </div>

        <h1 className="mt-5 font-display text-4xl sm:text-5xl font-extrabold tracking-wider uppercase bg-gradient-to-b from-white via-slate-100 to-amber-200 bg-clip-text text-transparent">
          INDOCASE
        </h1>
        <p className="mt-1 text-xs font-bold tracking-[0.24em] uppercase text-amber-400/90">
          Tahta Sang Raja
        </p>

        {/* Loading Bar */}
        <div className="mt-7 w-full max-w-[260px] space-y-2">
          <div className="w-full h-2.5 rounded-full bg-slate-800/90 border border-slate-700/80 overflow-hidden p-[1px]">
            <motion.div
              initial={{ width: '0%' }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="h-full rounded-full bg-gradient-to-r from-amber-500 via-orange-500 to-amber-300 shadow-[0_0_12px_rgba(249,115,22,0.75)]"
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium">
            <span className="truncate">{statusLabel}</span>
            <span className="font-mono-tabular font-bold text-amber-300 shrink-0 ml-2">
              {progress}%
            </span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
