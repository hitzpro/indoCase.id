import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { CASE_DATA, useGameStore } from './game/store';
import { ViewportFrame } from './ui/components/ViewportFrame';
import { SplashScreen } from './ui/components/SplashScreen';
import {
  MobileInstallExperience,
  OfflineIndicator,
} from './ui/components/PWAInstallPrompt';
import { TitleScreen } from './ui/screens/TitleScreen';
import { DialogScreen } from './ui/screens/DialogScreen';
import { ProfileScreen } from './ui/screens/ProfileScreen';
import { BoardScreen } from './ui/screens/BoardScreen';
import { TkpCountdownScreen } from './ui/screens/TkpCountdownScreen';
import { TkpSceneScreen } from './ui/screens/TkpSceneScreen';
import { DevPanel } from './dev/DevPanel';

export function App() {
  const stage = useGameStore((s) => s.stage);
  const introIndex = useGameStore((s) => s.introIndex);
  const errorBanner = useGameStore((s) => s.errorBanner);
  const clearError = useGameStore((s) => s.clearError);
  const advanceIntroDialog = useGameStore((s) => s.advanceIntroDialog);

  const [devOpen, setDevOpen] = useState(false);
  const [splashDone, setSplashDone] = useState(false);

  const renderStage = () => {
    switch (stage) {
      case 'OPENING':
        return <TitleScreen key="OPENING" />;
      case 'INTRO_DIALOG':
        return (
          <DialogScreen
            key="INTRO_DIALOG"
            dialogs={CASE_DATA.introDialogs}
            currentIndex={introIndex}
            onAdvance={advanceIntroDialog}
          />
        );
      case 'PROFILE':
        return <ProfileScreen key="PROFILE" />;
      case 'BOARD':
        return (
          <BoardScreen
            key="BOARD"
            onOpenDevDrawer={import.meta.env.DEV ? () => setDevOpen((v) => !v) : undefined}
          />
        );
      case 'TKP_COUNTDOWN':
        return <TkpCountdownScreen key="TKP_COUNTDOWN" />;
      case 'TKP_PLAY':
        return <TkpSceneScreen key="TKP_PLAY" />;
      default:
        return <TitleScreen key="OPENING_DEFAULT" />;
    }
  };

  return (
    <ViewportFrame>
      {errorBanner && (
        <div
          role="alert"
          className="absolute top-3 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-lg bg-rose-950/95 border border-rose-700 text-xs text-rose-100 flex items-center gap-4 shadow-xl"
        >
          <span>{errorBanner}</span>
          <button
            type="button"
            onClick={clearError}
            className="text-rose-300 hover:text-white font-semibold cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      {!splashDone ? (
        <SplashScreen onComplete={() => setSplashDone(true)} />
      ) : (
        <main className="flex-1 min-h-0 flex flex-col overflow-hidden">
          <AnimatePresence mode="wait">{renderStage()}</AnimatePresence>
        </main>
      )}

      <MobileInstallExperience ready={splashDone} />
      <OfflineIndicator />

      {import.meta.env.DEV && <DevPanel open={devOpen} onClose={() => setDevOpen(false)} />}
    </ViewportFrame>
  );
}

export default App;

