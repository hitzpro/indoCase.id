import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, ArrowRight } from 'lucide-react';
import { GAME_CONFIG, useGameStore } from '../../game/store';
import { CHARACTER_PORTRAITS, SCENE_BG_TKP_A } from '../assets';

export const ProfileScreen: React.FC = () => {
  const player = useGameStore((s) => s.player);
  const submitPlayerProfile = useGameStore((s) => s.submitPlayerProfile);
  const [nameInput, setNameInput] = useState(player.name || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitPlayerProfile(nameInput);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="relative flex-1 w-full h-full flex items-center justify-center p-6 overflow-hidden"
    >
      <img
        src={SCENE_BG_TKP_A}
        alt="Latar Satgas"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-20 blur-[3px]"
      />
      <div className="absolute inset-0 bg-[#070b12]/80" />

      <form
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-lg bg-[#101828]/95 border border-slate-700/80 rounded-xl p-6 sm:p-7 shadow-2xl space-y-5"
      >
        <div className="flex items-center gap-3.5 border-b border-slate-800 pb-4">
          <img
            src={CHARACTER_PORTRAITS.ferdy}
            alt="Ferdy Irwan"
            referrerPolicy="no-referrer"
            className="w-14 h-14 rounded-lg object-cover border border-amber-500/40 shrink-0"
          />
          <div>
            <p className="text-xs text-amber-400 font-medium">Registrasi Lencana Detektif</p>
            <h2 className="font-display text-xl font-bold text-slate-50">
              Identitas Anggota Baru
            </h2>
          </div>
        </div>

        <div>
          <label htmlFor="detective-name" className="block text-xs font-medium text-slate-300 mb-2">
            Nama Detektif
          </label>
          <input
            id="detective-name"
            type="text"
            maxLength={24}
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="Masukkan namamu (mis. Aditya)"
            autoFocus
            className="w-full px-4 py-3 rounded-lg bg-[#080d16] border border-slate-700 focus:border-amber-400 focus:outline-none text-sm text-slate-100 placeholder:text-slate-500"
          />
        </div>

        <div className="p-3.5 rounded-lg bg-[#090f1a] border border-slate-800 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <p className="text-[11px] text-slate-400">Pangkat Awal</p>
            <p className="text-sm font-semibold text-amber-300">{GAME_CONFIG.initialRank}</p>
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-3 rounded-lg bg-orange-500 hover:bg-orange-400 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <span>Buka Papan Kasus</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>
    </motion.div>
  );
};
