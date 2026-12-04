import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  CheckCircle2,
  ShieldAlert,
} from 'lucide-react';
import { CASE_DATA } from '../../../game/store';
import { gameAudio } from '../../../game/audio';
import type {
  PerpetratorTraitItem,
  SuspectId,
  SuspectItem,
} from '../../../types/game';
import { SUSPECT_PORTRAITS } from '../../assets';

const LINEUP_MAX_CM = 195;
const LINEUP_MIN_CM = 125;
const LINEUP_SPAN_CM = LINEUP_MAX_CM - LINEUP_MIN_CM;
const LINEUP_HEIGHT_MARKS = [190, 180, 170, 160, 150, 140];

function getSuspectImageHeightPct(suspect: SuspectItem): number {
  const visiblePct = ((suspect.heightCm - LINEUP_MIN_CM) / LINEUP_SPAN_CM) * 100;
  const visibleFraction = Math.max(0.5, 1 - (suspect.pngTopOffsetRatio ?? 0));
  return Math.min(99, visiblePct / visibleFraction);
}

function splitValueUnit(val: string): { main: string; unit?: string } {
  const parts = val.trim().split(/\s+/);
  if (parts.length >= 2 && /^\d+([.,]\d+)?$/.test(parts[0])) {
    return { main: parts[0], unit: parts.slice(1).join(' ') };
  }
  return { main: val };
}

interface TraitCheckState {
  suspectId: SuspectId;
  activeTraitId: string | null;
  results: Record<string, 'match' | 'mismatch'>;
}

interface SuspectsPanelProps {
  discoveredSuspects: SuspectItem[];
  discoveredTraits: PerpetratorTraitItem[];
  selectedSuspectId: SuspectId | null;
  setSelectedSuspectId: (id: SuspectId | null) => void;
  talkedSuspectIds: SuspectId[];
  talkedPhase2SuspectIds: SuspectId[];
  kangOwiPhase2Unlocked: boolean;
  brandoPhase2Unlocked: boolean;
  capturedSuspectId: SuspectId | null;
  brandoFollowupCompleted: boolean;
  smokerClueUnlocked: boolean;
  brandoPhase2Completed: boolean;
  captureSessionReady: boolean;
  stars: number;
  renderTraitIcon: (
    iconKey: PerpetratorTraitItem['iconKey'],
    className?: string
  ) => React.ReactNode;
  onStartInterrogation: (suspectId: SuspectId, isReplay: boolean, phase: 1 | 2) => void;
  onCaptureSuspect: (suspectId: SuspectId) => void;
}

export const SuspectsPanel: React.FC<SuspectsPanelProps> = ({
  discoveredSuspects,
  discoveredTraits,
  selectedSuspectId,
  setSelectedSuspectId,
  talkedSuspectIds,
  talkedPhase2SuspectIds,
  kangOwiPhase2Unlocked,
  brandoPhase2Unlocked,
  capturedSuspectId,
  brandoFollowupCompleted,
  smokerClueUnlocked,
  brandoPhase2Completed,
  captureSessionReady,
  stars,
  renderTraitIcon,
  onStartInterrogation,
  onCaptureSuspect,
}) => {
  const [traitCheck, setTraitCheck] = useState<TraitCheckState | null>(null);
  const checkTimersRef = useRef<number[]>([]);

  const clearTraitTimers = () => {
    for (const id of checkTimersRef.current) {
      window.clearTimeout(id);
    }
    checkTimersRef.current = [];
  };

  useEffect(() => {
    return () => {
      clearTraitTimers();
    };
  }, []);

  // Reset trait check if suspect selection changes away from the checked suspect
  useEffect(() => {
    if (traitCheck && traitCheck.suspectId !== selectedSuspectId) {
      clearTraitTimers();
      setTraitCheck(null);
    }
  }, [selectedSuspectId, traitCheck]);

  const isPhase2ReadyForSuspect = (suspectId: SuspectId): boolean => {
    if (suspectId === 'suspect_kang_owi') return kangOwiPhase2Unlocked;
    if (suspectId === 'suspect_brando') return brandoPhase2Unlocked;
    return false;
  };

  const handleTriggerCaptureCheck = (suspect: SuspectItem) => {
    if (stars < 1 || traitCheck || capturedSuspectId) return;
    clearTraitTimers();

    if (discoveredTraits.length === 0) {
      onCaptureSuspect(suspect.id);
      return;
    }

    setTraitCheck({
      suspectId: suspect.id,
      activeTraitId: discoveredTraits[0].id,
      results: {},
    });

    discoveredTraits.forEach((trait, idx) => {
      const t = window.setTimeout(() => {
        const isMatch = suspect.matchingTraitIds.includes(trait.id);
        gameAudio.playSfx(isMatch ? 'clueUnlock' : 'wrong');
        setTraitCheck((prev) => {
          if (!prev || prev.suspectId !== suspect.id) return prev;
          return {
            ...prev,
            activeTraitId: trait.id,
            results: {
              ...prev.results,
              [trait.id]: isMatch ? 'match' : 'mismatch',
            },
          };
        });
      }, idx * 480 + 180);
      checkTimersRef.current.push(t);
    });

    const finishTimer = window.setTimeout(() => {
      setTraitCheck(null);
      onCaptureSuspect(suspect.id);
    }, discoveredTraits.length * 480 + 750);
    checkTimersRef.current.push(finishTimer);
  };

  const isVerifying = Boolean(traitCheck);

  return (
    <motion.div
      key="tab-suspects"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="relative flex-1 mx-4 sm:mx-6 my-2 rounded-xl border border-slate-800 bg-[#0b1220] text-slate-100 overflow-hidden flex flex-col justify-between shadow-2xl"
    >
      {/* UPPER STAGE: Police Lineup Height Wall + Suspects (100% shared height scale, bottom flush) */}
      <div className="relative z-10 flex-1 min-h-0 overflow-hidden">
        {/* Calibrated Height Markings Background (190 cm down to 140 cm) */}
        <div className="absolute inset-0 pointer-events-none opacity-35">
          {LINEUP_HEIGHT_MARKS.map((cm) => {
            const topPct = ((LINEUP_MAX_CM - cm) / LINEUP_SPAN_CM) * 100;
            return (
              <div
                key={cm}
                style={{ top: `${topPct}%` }}
                className="absolute inset-x-0 -translate-y-1/2 flex items-center gap-3 px-5 sm:px-7"
              >
                <span className="font-mono-tabular text-[11px] font-bold text-slate-300 w-12 shrink-0">
                  {cm} cm
                </span>
                <div className="flex-1 h-[1px] bg-slate-400/80" />
              </div>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          {!selectedSuspectId ? (
            <motion.div
              key="suspects-lineup-grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="relative z-10 w-full h-full flex items-end justify-center gap-5 sm:gap-12 px-10 sm:px-16"
            >
              {discoveredSuspects.length === 0 ? (
                <div className="my-auto text-center px-6 py-5 rounded-2xl bg-[#070b14]/90 border border-slate-800 shadow-xl max-w-sm">
                  <Users className="w-9 h-9 text-slate-500 mx-auto mb-2" />
                  <p className="text-sm font-bold text-slate-200">
                    Belum Ada Tersangka Teridentifikasi
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Periksa barang bukti di Tab Lab untuk membuka data tersangka.
                  </p>
                </div>
              ) : (
                discoveredSuspects.map((suspect) => {
                  const phase2Available = isPhase2ReadyForSuspect(suspect.id);
                  const phase1Pending = !talkedSuspectIds.includes(suspect.id);
                  const phase2Pending =
                    phase2Available && !talkedPhase2SuspectIds.includes(suspect.id);
                  const needsAction =
                    captureSessionReady && !capturedSuspectId
                      ? true
                      : suspect.id !== 'suspect_sutardi' &&
                        (phase1Pending || phase2Pending);
                  const imgHeightPct = getSuspectImageHeightPct(suspect);

                  return (
                    <div
                      key={suspect.id}
                      className="relative flex flex-col items-center justify-end h-full w-40 sm:w-52"
                    >
                      <img
                        src={SUSPECT_PORTRAITS[suspect.portraitKey]}
                        alt={suspect.name}
                        referrerPolicy="no-referrer"
                        style={{ height: `${imgHeightPct}%` }}
                        className="w-auto max-w-full object-contain object-bottom drop-shadow-[0_14px_26px_rgba(0,0,0,0.9)] select-none pointer-events-none"
                      />

                      <button
                        type="button"
                        onClick={() => setSelectedSuspectId(suspect.id)}
                        className="absolute bottom-2.5 z-20 px-3.5 sm:px-4 py-1.5 rounded-xl bg-[#060911] hover:bg-orange-500 hover:text-slate-950 border border-slate-700 text-slate-100 text-xs font-extrabold shadow-2xl cursor-pointer transition-colors whitespace-nowrap flex items-center gap-2"
                      >
                        <span>Lihat Detail · {suspect.name}</span>
                        {needsAction && (
                          <span className="w-2.5 h-2.5 rounded-full bg-rose-500 border border-white animate-pulse shrink-0" />
                        )}
                      </button>
                    </div>
                  );
                })
              )}
            </motion.div>
          ) : (
            (() => {
              const suspect = CASE_DATA.suspects.find(
                (s) => s.id === selectedSuspectId
              );
              if (!suspect) return null;

              const phase2Ready = isPhase2ReadyForSuspect(suspect.id);
              const activePhase: 1 | 2 = phase2Ready ? 2 : 1;
              const isTalkedForPhase = phase2Ready
                ? talkedPhase2SuspectIds.includes(suspect.id)
                : talkedSuspectIds.includes(suspect.id);
              const isCaptured = capturedSuspectId === suspect.id;
              const matchingTraits = discoveredTraits.filter((dt) => {
                if (!suspect.matchingTraitIds.includes(dt.id)) return false;
                if (
                  suspect.id === 'suspect_brando' &&
                  dt.id === 'trait_relation' &&
                  !brandoFollowupCompleted
                ) {
                  return false;
                }
                if (
                  suspect.id === 'suspect_kang_owi' &&
                  dt.id === 'trait_smoker' &&
                  !smokerClueUnlocked
                ) {
                  return false;
                }
                if (
                  suspect.id === 'suspect_brando' &&
                  dt.id === 'trait_smoker' &&
                  !brandoPhase2Completed
                ) {
                  return false;
                }
                return true;
              });
              // Exclude height and blood_a from Keterangan since Tinggi & Gol. Darah have dedicated stat cards
              const keteranganTraits = matchingTraits.filter(
                (mt) => mt.id !== 'trait_height' && mt.id !== 'trait_blood_a'
              );
              const currentIdx = discoveredSuspects.findIndex(
                (s) => s.id === suspect.id
              );
              const canCycleSuspects = discoveredSuspects.length > 1;
              const cycleDetailSuspect = (dir: -1 | 1) => {
                if (!canCycleSuspects || currentIdx < 0 || isVerifying) return;
                const nextIdx =
                  (currentIdx + dir + discoveredSuspects.length) %
                  discoveredSuspects.length;
                setSelectedSuspectId(discoveredSuspects[nextIdx].id);
              };
              const imgHeightPct = getSuspectImageHeightPct(suspect);
              const weightParts = splitValueUnit(suspect.weightLabel);
              const heightParts = splitValueUnit(suspect.heightLabel);

              const activeResults =
                traitCheck?.suspectId === suspect.id ? traitCheck.results : {};
              const bloodStatus = activeResults.trait_blood_a;
              const heightStatus = activeResults.trait_height;
              const relationStatus = activeResults.trait_relation;
              const smokerStatus = activeResults.trait_smoker;

              // Highlight Keterangan box on mismatch if active check is checking relation/smoker that the suspect lacks
              const keteranganMismatchLabel =
                relationStatus === 'mismatch' &&
                !keteranganTraits.some((k) => k.id === 'trait_relation')
                  ? 'Tidak Cocok'
                  : smokerStatus === 'mismatch' &&
                    !keteranganTraits.some((k) => k.id === 'trait_smoker')
                  ? 'Tidak Cocok'
                  : null;

              const renderStatusPill = (status?: 'match' | 'mismatch') => {
                if (!status) return null;
                return (
                  <span
                    className={`mt-1 px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase tracking-wider whitespace-nowrap ${
                      status === 'match'
                        ? 'bg-orange-500 text-slate-950 shadow-[0_0_10px_rgba(249,115,22,0.8)]'
                        : 'bg-rose-600 text-white shadow-[0_0_10px_rgba(225,29,72,0.8)]'
                    }`}
                  >
                    {status === 'match' ? 'Cocok' : 'Tidak Cocok'}
                  </span>
                );
              };

              return (
                <motion.div
                  key={`suspect-detail-${suspect.id}`}
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="relative z-10 w-full h-full flex items-center justify-center px-4 sm:px-8"
                >
                  <button
                    type="button"
                    disabled={isVerifying}
                    onClick={() => setSelectedSuspectId(null)}
                    className="absolute top-3 left-4 sm:left-6 px-4 py-1.5 rounded-full bg-[#060911]/95 hover:bg-slate-800 disabled:opacity-45 border border-slate-700 text-slate-100 text-xs font-bold flex items-center gap-1.5 shadow-lg cursor-pointer z-30"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Kembali</span>
                  </button>

                  {canCycleSuspects && (
                    <>
                      <button
                        type="button"
                        disabled={isVerifying}
                        onClick={() => cycleDetailSuspect(-1)}
                        className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#060911]/95 hover:bg-orange-500 hover:text-slate-950 disabled:opacity-45 border border-slate-700 text-slate-100 flex items-center justify-center shadow-xl cursor-pointer transition-colors z-30"
                        aria-label="Tersangka sebelumnya"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        disabled={isVerifying}
                        onClick={() => cycleDetailSuspect(1)}
                        className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#060911]/95 hover:bg-orange-500 hover:text-slate-950 disabled:opacity-45 border border-slate-700 text-slate-100 flex items-center justify-center shadow-xl cursor-pointer transition-colors z-30"
                        aria-label="Tersangka berikutnya"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </>
                  )}

                  <div className="w-full max-w-5xl h-full grid grid-cols-12 items-end gap-4 sm:gap-7 px-8 sm:px-12">
                    {/* Left: Cutout Portrait Flush Bottom + CTA Raised */}
                    <div className="col-span-5 h-full flex flex-col items-center justify-end relative">
                      <img
                        src={SUSPECT_PORTRAITS[suspect.portraitKey]}
                        alt={suspect.name}
                        referrerPolicy="no-referrer"
                        style={{ height: `${imgHeightPct}%` }}
                        className="w-auto max-w-full object-contain object-bottom drop-shadow-[0_18px_36px_rgba(0,0,0,0.92)] pointer-events-none select-none"
                      />

                      {(captureSessionReady || suspect.id !== 'suspect_sutardi') && (
                        <div className="absolute bottom-8 z-30 flex items-center justify-center gap-2">
                          {isCaptured ? (
                            <button
                              type="button"
                              disabled
                              className="py-2 px-5 rounded-xl bg-emerald-950/90 border border-emerald-500/50 text-emerald-300 text-xs font-extrabold cursor-default shadow-xl whitespace-nowrap"
                            >
                              Sudah Ditangkap
                            </button>
                          ) : captureSessionReady ? (
                            <>
                              <button
                                type="button"
                                disabled={stars < 1 || isVerifying}
                                onClick={() => handleTriggerCaptureCheck(suspect)}
                                className={`py-2 px-5 rounded-xl text-xs font-extrabold transition-all shadow-xl flex items-center justify-center gap-1.5 whitespace-nowrap ${
                                  stars >= 1 && !isVerifying
                                    ? 'bg-orange-500 hover:bg-orange-400 text-slate-950 shadow-[0_8px_22px_rgba(249,115,22,0.45)] cursor-pointer'
                                    : 'bg-slate-800 text-slate-400 border border-slate-700 cursor-not-allowed'
                                }`}
                              >
                                <ShieldAlert className="w-3.5 h-3.5" />
                                <span>
                                  {isVerifying ? 'Memeriksa Ciri...' : 'Tangkap (1★)'}
                                </span>
                              </button>
                              {suspect.id !== 'suspect_sutardi' && (
                                <button
                                  type="button"
                                  disabled={isVerifying}
                                  onClick={() =>
                                    onStartInterrogation(suspect.id, true, activePhase)
                                  }
                                  className="py-2 px-3 rounded-xl bg-[#060911]/95 hover:bg-slate-800 disabled:opacity-45 border border-slate-600 text-slate-200 text-xs font-bold cursor-pointer shadow-xl whitespace-nowrap"
                                >
                                  Ulangi
                                </button>
                              )}
                            </>
                          ) : isTalkedForPhase ? (
                            <button
                              type="button"
                              onClick={() =>
                                onStartInterrogation(suspect.id, true, activePhase)
                              }
                              className="py-2 px-5 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 text-xs font-extrabold cursor-pointer shadow-[0_8px_20px_rgba(249,115,22,0.35)] flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                              <span>Ulangi Percakapan</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={stars < 1}
                              onClick={() =>
                                onStartInterrogation(suspect.id, false, activePhase)
                              }
                              className={`relative py-2 px-5 rounded-xl text-xs font-extrabold transition-all shadow-xl flex items-center justify-center gap-2 whitespace-nowrap ${
                                stars >= 1
                                  ? 'bg-orange-500 hover:bg-orange-400 text-slate-950 shadow-[0_8px_20px_rgba(249,115,22,0.35)] cursor-pointer'
                                  : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                              }`}
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                              <span>Bicara (1★)</span>
                              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 border border-white animate-pulse" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Right: Suspect Detail Container */}
                    <div className="col-span-7 self-center bg-[#060911]/95 border border-slate-700/90 rounded-2xl p-4 sm:p-5 shadow-2xl flex flex-col justify-between gap-3.5">
                      <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-2.5">
                        <h3 className="font-display text-xl sm:text-2xl font-extrabold text-white leading-tight">
                          {suspect.name}
                        </h3>
                        {isCaptured && (
                          <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-400 whitespace-nowrap">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Ditangkap</span>
                          </span>
                        )}
                      </div>

                      {/* Physical Data Cards */}
                      <div className="flex items-stretch gap-2">
                        <div
                          className={`flex-1 min-w-0 px-2 py-2.5 rounded-xl border flex flex-col items-center justify-center text-center transition-all duration-200 ${
                            bloodStatus === 'match'
                              ? 'bg-orange-950/55 border-orange-400 ring-2 ring-orange-400/75 animate-pulse shadow-[0_0_18px_rgba(249,115,22,0.55)]'
                              : bloodStatus === 'mismatch'
                              ? 'bg-rose-950/55 border-rose-500 ring-2 ring-rose-500/75 animate-pulse shadow-[0_0_18px_rgba(225,29,72,0.55)]'
                              : 'bg-[#0c1322] border-slate-800'
                          }`}
                        >
                          <p className="text-[12px] text-slate-400 leading-tight whitespace-nowrap">
                            Gol. Darah
                          </p>
                          <p className="text-[16px] sm:text-[18px] font-extrabold font-mono-tabular text-white mt-0.5 leading-tight whitespace-nowrap">
                            {suspect.bloodType}
                          </p>
                          {renderStatusPill(bloodStatus)}
                        </div>

                        <div className="flex-[1.55] min-w-0 px-2.5 py-2.5 rounded-xl bg-[#0c1322] border border-slate-800 flex flex-col items-center justify-center text-center">
                          <p className="text-[12px] text-slate-400 leading-tight whitespace-nowrap">
                            Warna Mata
                          </p>
                          <p className="text-[16px] sm:text-[17px] font-extrabold text-white mt-0.5 leading-tight whitespace-nowrap">
                            {suspect.eyeColor}
                          </p>
                        </div>

                        <div className="flex-1 min-w-0 px-2 py-2.5 rounded-xl bg-[#0c1322] border border-slate-800 flex flex-col items-center justify-center text-center">
                          <p className="text-[12px] text-slate-400 leading-tight whitespace-nowrap">
                            Berat
                          </p>
                          <p className="font-mono-tabular text-white mt-0.5 leading-tight whitespace-nowrap">
                            <span className="text-[16px] sm:text-[18px] font-extrabold">
                              {weightParts.main}
                            </span>
                            {weightParts.unit && (
                              <span className="text-[11px] font-semibold text-slate-300 ml-0.5">
                                {weightParts.unit}
                              </span>
                            )}
                          </p>
                        </div>

                        <div
                          className={`flex-1 min-w-0 px-2 py-2.5 rounded-xl border flex flex-col items-center justify-center text-center transition-all duration-200 ${
                            heightStatus === 'match'
                              ? 'bg-orange-950/55 border-orange-400 ring-2 ring-orange-400/75 animate-pulse shadow-[0_0_18px_rgba(249,115,22,0.55)]'
                              : heightStatus === 'mismatch'
                              ? 'bg-rose-950/55 border-rose-500 ring-2 ring-rose-500/75 animate-pulse shadow-[0_0_18px_rgba(225,29,72,0.55)]'
                              : 'bg-[#0c1322] border-slate-800'
                          }`}
                        >
                          <p className="text-[12px] text-slate-400 leading-tight whitespace-nowrap">
                            Tinggi
                          </p>
                          <p className="font-mono-tabular text-white mt-0.5 leading-tight whitespace-nowrap">
                            <span className="text-[16px] sm:text-[18px] font-extrabold">
                              {heightParts.main}
                            </span>
                            {heightParts.unit && (
                              <span className="text-[11px] font-semibold text-slate-300 ml-0.5">
                                {heightParts.unit}
                              </span>
                            )}
                          </p>
                          {renderStatusPill(heightStatus)}
                        </div>
                      </div>

                      {/* Centered Keterangan Section */}
                      <div
                        className={`flex flex-col items-center justify-center text-center gap-2 pt-1.5 pb-1 px-3 rounded-xl transition-all duration-200 ${
                          keteranganMismatchLabel
                            ? 'bg-rose-950/40 border border-rose-500/75 animate-pulse'
                            : 'border border-transparent'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <p className="text-xs font-bold text-slate-300">
                            Keterangan
                          </p>
                          {keteranganMismatchLabel && (
                            <span className="px-1.5 py-0.5 rounded bg-rose-600 text-white text-[9px] font-extrabold uppercase tracking-wider">
                              {keteranganMismatchLabel}
                            </span>
                          )}
                        </div>
                        {keteranganTraits.length === 0 ? (
                          <p className="text-[11px] text-slate-500 italic">
                            Belum ada keterangan khusus.
                          </p>
                        ) : (
                          <div className="flex flex-wrap items-center justify-center gap-2.5">
                            {keteranganTraits.map((kt) => {
                              const ktStatus = activeResults[kt.id];
                              return (
                                <div
                                  key={kt.id}
                                  className="relative group/ket flex flex-col items-center justify-center cursor-default"
                                >
                                  <div
                                    className={`p-2 rounded-xl border flex items-center justify-center transition-all duration-200 ${
                                      ktStatus === 'match'
                                        ? 'bg-orange-500/25 border-orange-400 ring-2 ring-orange-400/80 animate-pulse shadow-[0_0_16px_rgba(249,115,22,0.7)]'
                                        : 'bg-rose-950/45 border-rose-500/45'
                                    }`}
                                  >
                                    {renderTraitIcon(
                                      kt.iconKey,
                                      ktStatus === 'match'
                                        ? 'w-6 h-6 text-orange-300'
                                        : 'w-6 h-6 text-rose-400'
                                    )}
                                  </div>
                                  {ktStatus === 'match' && (
                                    <span className="mt-1 px-1.5 py-0.5 rounded bg-orange-500 text-slate-950 text-[9px] font-extrabold uppercase tracking-wider">
                                      Cocok
                                    </span>
                                  )}
                                  <div className="pointer-events-none opacity-0 group-hover/ket:opacity-100 transition-opacity duration-150 absolute left-1/2 -translate-x-1/2 bottom-full mb-2 w-52 px-2.5 py-1.5 rounded-lg bg-[#04070e] border border-rose-500/50 shadow-2xl text-[10px] text-slate-200 z-40">
                                    <p className="font-bold text-rose-300">{kt.label}</p>
                                    <p className="mt-0.5 text-slate-300">{kt.detail}</p>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })()
          )}
        </AnimatePresence>
      </div>

      {/* BOTTOM SECTION: CENTERED CIRI-CIRI PELAKU CARD ROW (NO SCROLLBAR) */}
      <div className="relative z-20 shrink-0 px-4 sm:px-6 pb-3 pt-2 bg-[#070b14]/95 border-t border-slate-800 flex items-center justify-center gap-3 sm:gap-4">
        {discoveredTraits.length === 0 ? (
          <div className="h-20 flex items-center justify-center">
            <p className="text-xs text-slate-500 italic">
              Belum ada ciri-ciri pelaku yang teridentifikasi dari hasil Lab.
            </p>
          </div>
        ) : (
          discoveredTraits.map((trait) => {
            const status = traitCheck?.results[trait.id];
            const isActiveCheck = traitCheck?.activeTraitId === trait.id;

            return (
              <div
                key={trait.id}
                className={`relative group/pelaku w-32 sm:w-40 h-20 rounded-2xl border px-3 flex flex-col items-center justify-center gap-1 text-center shadow-lg cursor-default transition-all duration-200 ${
                  status === 'match'
                    ? 'bg-orange-950/60 border-orange-400 ring-2 ring-orange-400/80 animate-pulse shadow-[0_0_20px_rgba(249,115,22,0.65)] scale-[1.03]'
                    : status === 'mismatch'
                    ? 'bg-rose-950/60 border-rose-500 ring-2 ring-rose-500/80 animate-pulse shadow-[0_0_20px_rgba(225,29,72,0.65)]'
                    : isActiveCheck
                    ? 'bg-[#0b1325] border-amber-400'
                    : 'bg-[#050810] border-slate-700/80 hover:border-amber-400/70'
                }`}
              >
                {status && (
                  <span
                    className={`absolute -top-2.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider whitespace-nowrap shadow-md ${
                      status === 'match'
                        ? 'bg-orange-500 text-slate-950'
                        : 'bg-rose-600 text-white'
                    }`}
                  >
                    {status === 'match' ? 'Cocok' : 'Tidak Cocok'}
                  </span>
                )}

                <span
                  className={
                    status === 'match'
                      ? 'text-orange-300'
                      : status === 'mismatch'
                      ? 'text-rose-300'
                      : 'text-amber-400'
                  }
                >
                  {renderTraitIcon(trait.iconKey, 'w-5 h-5 sm:w-6 sm:h-6')}
                </span>
                <span className="text-[10px] sm:text-[11px] font-bold text-slate-100 leading-tight line-clamp-2">
                  {trait.label}
                </span>

                <div className="pointer-events-none opacity-0 group-hover/pelaku:opacity-100 transition-opacity duration-150 absolute left-1/2 -translate-x-1/2 bottom-full mb-2 w-56 px-3 py-2 rounded-xl bg-[#04060c] border border-amber-500/50 shadow-2xl z-50 text-center">
                  <p className="text-[11px] text-amber-100 leading-relaxed">
                    {trait.detail}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </motion.div>
  );
};
