import React, { useState } from 'react';
import {
  Zap,
  Star,
  FastForward,
  RotateCcw,
  Save,
  Upload,
  Trash2,
  MapPin,
  X,
  Coins,
  Sparkles,
  Unlock,
} from 'lucide-react';
import { useGameStore } from '../game/store';
import { HotspotEditorModal } from '../tools/hotspot-editor/HotspotEditorModal';

interface DevPanelProps {
  open: boolean;
  onClose: () => void;
}

export const DevPanel: React.FC<DevPanelProps> = ({ open, onClose }) => {
  const stage = useGameStore((s) => s.stage);
  const devCheckpoints = useGameStore((s) => s.devCheckpoints);
  const devFillEnergy = useGameStore((s) => s.devFillEnergy);
  const devAddStars = useGameStore((s) => s.devAddStars);
  const devAddCoins = useGameStore((s) => s.devAddCoins);
  const devAddXp = useGameStore((s) => s.devAddXp);
  const devSkipAnalysis = useGameStore((s) => s.devSkipAnalysis);
  const devUnlockTkp2 = useGameStore((s) => s.devUnlockTkp2);
  const devUnlockTkp3 = useGameStore((s) => s.devUnlockTkp3);
  const devUnlockEconomy = useGameStore((s) => s.devUnlockEconomy);
  const devRestartGame = useGameStore((s) => s.devRestartGame);
  const devCreateCheckpoint = useGameStore((s) => s.devCreateCheckpoint);
  const devLoadCheckpoint = useGameStore((s) => s.devLoadCheckpoint);
  const devRemoveCheckpoint = useGameStore((s) => s.devRemoveCheckpoint);

  const [cpName, setCpName] = useState('');
  const [showHotspotEditor, setShowHotspotEditor] = useState(false);

  if (!import.meta.env.DEV || !open) return null;

  return (
    <>
      <div className="fixed inset-y-0 right-0 z-40 w-80 max-w-[90vw] bg-[#0d1422] border-l border-slate-700 shadow-2xl flex flex-col">
        <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-amber-400">Panel Mode Dev</h3>
            <p className="text-[11px] text-slate-400">Tahap aktif: {stage}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
            aria-label="Tutup panel dev"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scroll p-4 space-y-5">
          {/* Quick Cheats */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-300">Kontrol Ekonomi & Alur</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={devFillEnergy}
                className="py-2 px-2.5 rounded-lg bg-emerald-950/60 hover:bg-emerald-900/70 border border-emerald-800 text-emerald-200 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Energi 150</span>
              </button>

              <button
                type="button"
                onClick={() => devAddStars(10)}
                className="py-2 px-2.5 rounded-lg bg-amber-950/60 hover:bg-amber-900/70 border border-amber-800 text-amber-200 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
              >
                <Star className="w-3.5 h-3.5" />
                <span>+10 Bintang</span>
              </button>

              <button
                type="button"
                onClick={() => devAddCoins(500)}
                className="py-2 px-2.5 rounded-lg bg-yellow-950/60 hover:bg-yellow-900/70 border border-yellow-800 text-yellow-200 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
              >
                <Coins className="w-3.5 h-3.5" />
                <span>+500 Koin</span>
              </button>

              <button
                type="button"
                onClick={() => devAddXp(1000)}
                className="py-2 px-2.5 rounded-lg bg-purple-950/60 hover:bg-purple-900/70 border border-purple-800 text-purple-200 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>+1000 XP</span>
              </button>

              <button
                type="button"
                onClick={devSkipAnalysis}
                className="py-2 px-2.5 rounded-lg bg-sky-950/60 hover:bg-sky-900/70 border border-sky-800 text-sky-200 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
              >
                <FastForward className="w-3.5 h-3.5" />
                <span>Lewati Lab</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  devRestartGame();
                  onClose();
                }}
                className="py-2 px-2.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/70 border border-rose-800 text-rose-200 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restart</span>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={devUnlockTkp2}
                className="py-2 px-2.5 rounded-lg bg-indigo-950/60 hover:bg-indigo-900/70 border border-indigo-800 text-indigo-200 text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Buka TKP 2</span>
              </button>
              <button
                type="button"
                onClick={devUnlockTkp3}
                className="py-2 px-2.5 rounded-lg bg-indigo-950/60 hover:bg-indigo-900/70 border border-indigo-800 text-indigo-200 text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Buka TKP 3</span>
              </button>
            </div>
            <button
              type="button"
              onClick={devUnlockEconomy}
              className="w-full py-2 px-2.5 rounded-lg bg-teal-950/60 hover:bg-teal-900/70 border border-teal-800 text-teal-200 text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Unlock className="w-3.5 h-3.5" />
              <span>Buka Ekonomi & Pangkat Inspektur</span>
            </button>
          </div>

          {/* Hotspot Editor */}
          <div className="space-y-2 pt-3 border-t border-slate-800">
            <p className="text-xs font-semibold text-slate-300">Alat Bantu TKP</p>
            <button
              type="button"
              onClick={() => setShowHotspotEditor(true)}
              className="w-full py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs font-medium flex items-center justify-center gap-2 cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5 text-amber-400" />
              <span>Buka Hotspot Editor Polygon</span>
            </button>
          </div>

          {/* Save / Load Checkpoints */}
          <div className="space-y-2.5 pt-3 border-t border-slate-800">
            <p className="text-xs font-semibold text-slate-300">Checkpoint Save / Load</p>
            <div className="flex gap-2">
              <input
                type="text"
                value={cpName}
                onChange={(e) => setCpName(e.target.value)}
                placeholder="Nama checkpoint..."
                className="flex-1 px-2.5 py-1.5 rounded bg-slate-900 border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500"
              />
              <button
                type="button"
                onClick={() => {
                  devCreateCheckpoint(cpName);
                  setCpName('');
                }}
                className="px-3 py-1.5 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save</span>
              </button>
            </div>

            <div className="space-y-1.5 max-h-60 overflow-y-auto custom-scroll">
              {devCheckpoints.length === 0 ? (
                <p className="text-[11px] text-slate-500">Belum ada checkpoint tersimpan.</p>
              ) : (
                devCheckpoints.map((cp) => (
                  <div
                    key={cp.id}
                    className="p-2 rounded bg-slate-900/80 border border-slate-800 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-200 truncate">{cp.label}</p>
                      <p className="text-[10px] text-slate-500 font-mono-tabular">
                        v{cp.snapshot.schemaVersion} · ★{cp.snapshot.stars} · E{cp.snapshot.energy}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => devLoadCheckpoint(cp.id)}
                        className="p-1.5 rounded bg-sky-900/60 hover:bg-sky-800 text-sky-200 cursor-pointer"
                        title="Load checkpoint"
                      >
                        <Upload className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => devRemoveCheckpoint(cp.id)}
                        className="p-1.5 rounded bg-slate-800 hover:bg-rose-900 text-slate-400 hover:text-rose-200 cursor-pointer"
                        title="Hapus checkpoint"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {showHotspotEditor && (
        <HotspotEditorModal onClose={() => setShowHotspotEditor(false)} />
      )}
    </>
  );
};
