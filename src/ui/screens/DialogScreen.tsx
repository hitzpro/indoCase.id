import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import type { CharacterData, CharacterId, DialogFrame, SuspectId } from '../../types/game';
import { CASE_DATA } from '../../game/store';
import { BOARD_OFFICE_BG, CHARACTER_PORTRAITS, SUSPECT_PORTRAITS } from '../assets';
import {
  DialogCornerPolaroids,
  HighlightedDialogText,
  parseDialogVisuals,
} from '../components/DialogTextRenderer';

interface DialogScreenProps {
  dialogs: DialogFrame[];
  currentIndex: number;
  onAdvance: () => void;
}

export const DialogScreen: React.FC<DialogScreenProps> = ({
  dialogs,
  currentIndex,
  onAdvance,
}) => {
  const frame = dialogs[Math.min(currentIndex, dialogs.length - 1)];
  const character: CharacterData | undefined =
    frame.speakerId === 'narrator'
      ? undefined
      : CASE_DATA.characters.find((c) => c.id === frame.speakerId);

  const portraitSrc =
    frame.speakerId === 'narrator'
      ? undefined
      : character
      ? CHARACTER_PORTRAITS[character.id as CharacterId]
      : SUSPECT_PORTRAITS[frame.speakerId as SuspectId];

  const [typedCount, setTypedCount] = useState(0);
  const fullText = frame.text;
  const isTypingDone = typedCount >= fullText.length;
  const dialogVisuals = parseDialogVisuals(fullText, typedCount, {
    victimKnown: false,
  });

  useEffect(() => {
    setTypedCount(0);
    const interval = window.setInterval(() => {
      setTypedCount((prev) => {
        if (prev >= fullText.length) {
          window.clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 22);
    return () => window.clearInterval(interval);
  }, [frame.id, fullText]);

  const handleInteraction = () => {
    if (!isTypingDone) {
      setTypedCount(fullText.length);
      return;
    }
    onAdvance();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      onClick={handleInteraction}
      className="relative flex-1 w-full h-full overflow-hidden flex flex-col justify-end p-6 sm:p-10 cursor-pointer select-none"
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleInteraction();
        }
      }}
    >
      <img
        src={BOARD_OFFICE_BG}
        alt="Latar Ruang Kerja Satgas"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-35 blur-[2px] scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#070b12] via-[#070b12]/70 to-[#070b12]/60" />

      {/* Minimalist Progress Counter + Top-Right Polaroids Array */}
      <div className="relative z-20 mb-auto flex items-start justify-between gap-4">
        <span className="font-mono-tabular text-xs text-slate-400 bg-black/40 px-2.5 py-1 rounded border border-slate-800">
          {currentIndex + 1} / {dialogs.length}
        </span>
        <DialogCornerPolaroids polaroids={dialogVisuals.polaroids} />
      </div>

      {/* Character Portrait + Typewriter Dialogue Frame */}
      <div className="relative z-20 flex flex-col sm:flex-row items-end gap-5 max-w-5xl w-full mx-auto">
        <AnimatePresence mode="wait">
          {character && portraitSrc && (
            <motion.div
              key={character.id}
              initial={{ opacity: 0, x: -14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.22 }}
              className="w-36 h-36 sm:w-52 sm:h-52 shrink-0 rounded-xl overflow-hidden border-2 border-amber-500/40 bg-slate-900 shadow-2xl"
            >
              <img
                src={portraitSrc}
                alt={character.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex-1 w-full bg-[#0d1422]/95 border border-slate-700/85 rounded-xl p-5 sm:p-6 shadow-2xl">
          <div className="mb-2">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-50">
              {character ? character.name : frame.speakerName || 'Narator'}
            </h2>
            {character && (
              <p className="text-xs text-amber-400 mt-0.5">
                {character.role} · {character.department}
              </p>
            )}
          </div>

          <p className="text-sm sm:text-base text-slate-100 leading-relaxed min-h-[4rem]">
            <HighlightedDialogText
              segments={dialogVisuals.segments}
              isTypingDone={isTypingDone}
            />
          </p>

          <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-800">
            <span className="text-xs text-slate-400">
              {isTypingDone ? 'Ketuk layar untuk lanjut' : 'Ketuk untuk selesaikan teks'}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleInteraction();
              }}
              className="px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{isTypingDone ? 'Lanjut' : 'Lewati Ketik'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
