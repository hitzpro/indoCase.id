import React from 'react';
import { motion } from 'framer-motion';
import { Play } from 'lucide-react';
import { useGameStore } from '../../game/store';
import { CHARACTER_PORTRAITS, SCENE_BG_TKP_A } from '../assets';
import { PWAInstallButton } from '../components/PWAInstallPrompt';

const CUTOUT_MASK_STYLE: React.CSSProperties = {
  maskImage:
    'radial-gradient(ellipse 76% 86% at 50% 42%, black 56%, transparent 98%), linear-gradient(to bottom, black 64%, transparent 100%)',
  WebkitMaskImage:
    'radial-gradient(ellipse 76% 86% at 50% 42%, black 56%, transparent 98%), linear-gradient(to bottom, black 64%, transparent 100%)',
  maskComposite: 'intersect',
  WebkitMaskComposite: 'source-in',
};

export const TitleScreen: React.FC = () => {
  const hasSavedProgress = useGameStore((s) => s.hasSavedProgress);
  const startFromOpening = useGameStore((s) => s.startFromOpening);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45 }}
      className="relative flex-1 w-full h-full overflow-hidden flex items-center justify-center select-none bg-[#05080f]"
    >
      {/* Atmospheric Backdrop */}
      <img
        src={SCENE_BG_TKP_A}
        alt="Latar indoCase"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover scale-105 brightness-50 blur-[1px]"
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(245,158,11,0.14) 0%, rgba(9,13,24,0.82) 55%, rgba(4,6,12,0.98) 100%)',
        }}
      />

      {/* In-app PWA install trigger (hides automatically when installed) */}
      <div className="absolute top-3 right-3 z-40 empty:hidden">
        <PWAInstallButton compact />
      </div>

      {/* LEFT SIDE CHARACTERS: Karakter 4 (outer, delay 0.78s) + Karakter 3 (inner, delay 0.38s) */}
      <div className="absolute inset-y-0 left-0 w-[38%] sm:w-[34%] pointer-events-none flex items-end justify-start">
        {/* Karakter 4 — outer left, slides in 4th */}
        <motion.div
          initial={{ opacity: 0, x: -72 }}
          animate={{ opacity: 0.92, x: 0 }}
          transition={{ duration: 0.48, delay: 0.78, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-[56%] h-[78%] -ml-3 z-10"
        >
          <img
            src={CHARACTER_PORTRAITS.gheeia}
            alt=""
            referrerPolicy="no-referrer"
            style={CUTOUT_MASK_STYLE}
            className="w-full h-full object-cover object-top drop-shadow-[0_18px_28px_rgba(0,0,0,0.85)]"
          />
        </motion.div>

        {/* Karakter 3 — inner left, slides in 2nd */}
        <motion.div
          initial={{ opacity: 0, x: -64 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.48, delay: 0.38, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-[62%] h-[86%] -ml-14 sm:-ml-16 z-20"
        >
          <img
            src={CHARACTER_PORTRAITS.tear}
            alt=""
            referrerPolicy="no-referrer"
            style={CUTOUT_MASK_STYLE}
            className="w-full h-full object-cover object-top drop-shadow-[0_22px_34px_rgba(0,0,0,0.9)]"
          />
        </motion.div>
      </div>

      {/* RIGHT SIDE CHARACTERS: Karakter 1 (inner, delay 0.18s) + Karakter 2 (outer, delay 0.58s) */}
      <div className="absolute inset-y-0 right-0 w-[38%] sm:w-[34%] pointer-events-none flex items-end justify-end">
        {/* Karakter 1 — inner right, slides in 1st */}
        <motion.div
          initial={{ opacity: 0, x: 64 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.48, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-[62%] h-[86%] -mr-14 sm:-mr-16 z-20"
        >
          <img
            src={CHARACTER_PORTRAITS.ferdy}
            alt=""
            referrerPolicy="no-referrer"
            style={CUTOUT_MASK_STYLE}
            className="w-full h-full object-cover object-top drop-shadow-[0_22px_34px_rgba(0,0,0,0.9)]"
          />
        </motion.div>

        {/* Karakter 2 — outer right, slides in 3rd */}
        <motion.div
          initial={{ opacity: 0, x: 72 }}
          animate={{ opacity: 0.92, x: 0 }}
          transition={{ duration: 0.48, delay: 0.58, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-[56%] h-[78%] -mr-3 z-10"
        >
          <img
            src={CHARACTER_PORTRAITS.lissio}
            alt=""
            referrerPolicy="no-referrer"
            style={CUTOUT_MASK_STYLE}
            className="w-full h-full object-cover object-top drop-shadow-[0_18px_28px_rgba(0,0,0,0.85)]"
          />
        </motion.div>
      </div>

      {/* CENTER HERO: INDOCASE + Mainkan CTA + Versi */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.12 }}
        className="relative z-30 flex flex-col items-center justify-center text-center px-6"
      >
        <h1 className="font-display text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-wider uppercase drop-shadow-[0_8px_24px_rgba(0,0,0,0.95)] bg-gradient-to-b from-white via-slate-100 to-amber-200 bg-clip-text text-transparent">
          INDOCASE
        </h1>

        <button
          type="button"
          onClick={() => startFromOpening(true)}
          className="mt-6 group px-12 py-3.5 rounded-2xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-extrabold text-base tracking-wide shadow-[0_12px_36px_rgba(249,115,22,0.45)] flex items-center gap-2.5 transition-all hover:scale-105 active:scale-95 cursor-pointer"
        >
          <Play className="w-5 h-5 fill-slate-950" />
          <span>Mainkan</span>
        </button>

        {hasSavedProgress && (
          <button
            type="button"
            onClick={() => startFromOpening(false)}
            className="mt-2.5 px-4 py-1.5 rounded-full bg-black/70 hover:bg-black/90 text-xs font-semibold text-slate-200 hover:text-amber-300 border border-slate-700/80 transition-colors cursor-pointer"
          >
            Mulai dari Awal
          </button>
        )}

        <p className="mt-3 text-[11px] font-mono-tabular text-slate-400 tracking-wide">
          Versi 0.1.0
        </p>
      </motion.div>
    </motion.div>
  );
};
