import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Smartphone, Share, X, AlertTriangle, WifiOff } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`flex items-center justify-center gap-1.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-extrabold transition-colors cursor-pointer shadow-lg ${
          compact ? 'px-3 py-1.5 text-[11px]' : 'px-4 py-2 text-xs'
        }`}
      >
        <Download className="w-3.5 h-3.5" />
        <span>Pasang Aplikasi</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowGuideModal(true)}
          className={`flex items-center justify-center gap-1.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-extrabold transition-colors cursor-pointer shadow-lg ${
            compact ? 'px-3 py-1.5 text-[11px]' : 'px-4 py-2 text-xs'
          }`}
        >
          <Download className="w-3.5 h-3.5" />
          <span>Pasang di iPhone/iPad</span>
        </button>

        {showGuideModal && (
          <IOSInstallGuideModal onClose={() => setShowGuideModal(false)} />
        )}
      </>
    );
  }

  return null;
};

const IOSInstallGuideModal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <div
    className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
    onClick={onClose}
  >
    <div
      className="w-full max-w-sm rounded-2xl bg-[#0f172a] border border-amber-500/45 p-5 shadow-2xl space-y-4 text-slate-100"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <img
            src="/pwa-192x192.png"
            alt="indoCase"
            className="w-9 h-9 rounded-xl border border-amber-500/50 object-cover"
          />
          <div>
            <h3 className="font-display text-base font-extrabold text-white">
              Pasang di iPhone / iPad
            </h3>
            <p className="text-[11px] text-amber-300">Main penuh dalam mode Landscape</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
          aria-label="Tutup panduan pasang"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <ol className="text-xs text-slate-200 space-y-2.5 list-decimal list-inside leading-relaxed">
        <li>
          Ketuk tombol <strong className="text-amber-300">Bagikan (Share)</strong>{' '}
          <Share className="inline w-3.5 h-3.5 text-sky-400" /> di bilah Safari.
        </li>
        <li>
          Gulir ke bawah lalu pilih{' '}
          <strong className="text-amber-300">Tambah ke Layar Utama</strong> (Add to Home
          Screen).
        </li>
        <li>Buka ikon indoCase dari Layar Utama untuk layar penuh Landscape.</li>
      </ol>

      <button
        type="button"
        onClick={onClose}
        className="w-full py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-extrabold text-xs cursor-pointer transition-colors"
      >
        Mengerti
      </button>
    </div>
  </div>
);

interface MobileInstallExperienceProps {
  ready: boolean;
}

export const MobileInstallExperience: React.FC<MobileInstallExperienceProps> = ({
  ready,
}) => {
  const {
    isInstallable,
    isInstalled,
    isIOS,
    isMobileDevice,
    declinedInstall,
    install,
    declineInstall,
    resetDeclined,
  } = usePWAInstall();
  const [showBrowserMenuHint, setShowBrowserMenuHint] = useState(false);

  if (!ready || isInstalled || !isMobileDevice) {
    return null;
  }

  const handlePrimaryInstall = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowBrowserMenuHint(true);
  };

  return (
    <>
      {/* Mandatory Mobile Pre-Play Install Gate Modal until installed or explicitly declined */}
      <AnimatePresence>
        {!declinedInstall && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[85] bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-sm rounded-2xl bg-[#0d1422] border border-amber-500/50 p-5 shadow-[0_24px_64px_rgba(0,0,0,0.95)] flex flex-col items-center text-center gap-3.5 text-slate-100"
            >
              <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-orange-500 shadow-[0_0_24px_rgba(249,115,22,0.35)]">
                <img
                  src="/pwa-192x192.png"
                  alt="indoCase"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/40 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  <Smartphone className="w-3 h-3" />
                  Rekomendasi Mobile
                </span>
                <h3 className="font-display text-xl font-extrabold text-white">
                  Pasang indoCase di HP
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Pasang ke layar utama agar game otomatis terbuka dalam layar penuh Landscape tanpa terpotong bilah browser.
                </p>
              </div>

              {showBrowserMenuHint && (
                <div className="w-full p-3 rounded-xl bg-slate-900/95 border border-slate-700 text-left text-[11px] text-slate-200 space-y-1">
                  {isIOS ? (
                    <p>
                      Ketuk ikon <strong>Bagikan (Share)</strong> di Safari lalu pilih{' '}
                      <strong className="text-amber-300">Tambah ke Layar Utama</strong>.
                    </p>
                  ) : (
                    <p>
                      Ketuk menu browser (<strong>⋮</strong>) di pojok kanan atas lalu pilih{' '}
                      <strong className="text-amber-300">Tambahkan ke Layar Utama / Instal Aplikasi</strong>.
                    </p>
                  )}
                </div>
              )}

              <div className="w-full space-y-2 pt-1">
                <button
                  type="button"
                  onClick={handlePrimaryInstall}
                  className="w-full py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(249,115,22,0.4)] cursor-pointer transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>{isIOS ? 'Cara Pasang di iOS' : 'Pasang Aplikasi Sekarang'}</span>
                </button>

                <button
                  type="button"
                  onClick={declineInstall}
                  className="w-full py-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-slate-300 font-semibold text-[11px] cursor-pointer transition-colors"
                >
                  Tolak & Main di Browser (Pengalaman Kurang Optimal)
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Degraded Mobile Browser Banner shown when user rejects installation */}
      {declinedInstall && (
        <div className="fixed top-1.5 left-1/2 -translate-x-1/2 z-[75] max-w-[94vw] px-3 py-1 rounded-full bg-amber-950/90 border border-amber-500/60 text-amber-200 text-[10px] font-semibold shadow-xl flex items-center gap-2 backdrop-blur-sm">
          <AlertTriangle className="w-3 h-3 text-amber-400 shrink-0" />
          <span className="truncate">
            Mode browser mobile — layar terbatas tanpa instalasi
          </span>
          <button
            type="button"
            onClick={resetDeclined}
            className="px-2 py-0.5 rounded-full bg-orange-500 hover:bg-orange-400 text-slate-950 font-extrabold text-[10px] shrink-0 cursor-pointer"
          >
            Pasang
          </button>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-3 left-3 z-[80] flex items-center gap-2 rounded-lg bg-amber-600/95 px-3 py-1.5 text-[11px] font-bold text-slate-950 shadow-lg border border-amber-300/60">
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>Mode Offline — Menggunakan data tersimpan</span>
    </div>
  );
};
