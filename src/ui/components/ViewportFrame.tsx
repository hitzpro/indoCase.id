import React, { useEffect, useState } from 'react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

interface ViewportFrameProps {
  children: React.ReactNode;
}

type OrientationWithLock = ScreenOrientation & {
  lock?: (orientation: 'landscape' | 'portrait' | 'any') => Promise<void>;
};

/**
 * Enforces the 16:9 landscape layout scaled cleanly inside desktop or mobile screens.
 * On mobile portrait screens, automatically rotates the frame into horizontal landscape
 * so gameplay is never cramped into a 9:16 portrait strip.
 */
export const ViewportFrame: React.FC<ViewportFrameProps> = ({ children }) => {
  const { isInstalled, isMobileDevice, declinedInstall } = usePWAInstall();
  const [viewport, setViewport] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? window.innerHeight : 720,
  }));

  useEffect(() => {
    const updateSize = () => {
      setViewport({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    window.addEventListener('orientationchange', updateSize);
    return () => {
      window.removeEventListener('resize', updateSize);
      window.removeEventListener('orientationchange', updateSize);
    };
  }, []);

  useEffect(() => {
    if (!isMobileDevice) return;

    const tryLockLandscape = () => {
      const orientation = window.screen?.orientation as OrientationWithLock | undefined;
      if (orientation?.lock) {
        orientation.lock('landscape').catch(() => {
          // Browsers outside standalone/fullscreen reject lock() quietly
        });
      }
    };

    tryLockLandscape();
    window.addEventListener('pointerdown', tryLockLandscape, { once: true });
    return () => {
      window.removeEventListener('pointerdown', tryLockLandscape);
    };
  }, [isMobileDevice, isInstalled]);

  const isPortrait = viewport.height > viewport.width;
  const forceMobileLandscape = isMobileDevice && isPortrait;
  const isDegradedBrowserMode = isMobileDevice && !isInstalled && declinedInstall;

  const wrapperStyle: React.CSSProperties | undefined = forceMobileLandscape
    ? {
        position: 'fixed',
        top: '50%',
        left: '50%',
        width: `${viewport.height}px`,
        height: `${viewport.width}px`,
        transform: 'translate(-50%, -50%) rotate(90deg)',
        transformOrigin: 'center center',
      }
    : undefined;

  return (
    <div
      style={wrapperStyle}
      className={`bg-[#070a10] flex items-center justify-center overflow-hidden ${
        forceMobileLandscape ? '' : 'w-screen h-[100dvh]'
      } ${
        isDegradedBrowserMode
          ? 'p-2.5 pt-8 sm:p-3 sm:pt-8'
          : isMobileDevice
            ? 'p-0'
            : 'p-1 sm:p-2'
      }`}
    >
      <div
        className="w-full h-full flex items-center justify-center overflow-hidden"
        style={{ containerType: 'size' }}
      >
        <div
          className={`relative w-full h-full max-w-[min(100cqw,calc(100cqh*16/9))] max-h-[min(100cqh,calc(100cqw*9/16))] aspect-video bg-[#0f1623] overflow-hidden shadow-2xl flex flex-col ${
            isDegradedBrowserMode
              ? 'border border-amber-500/45 rounded-lg'
              : isMobileDevice && !forceMobileLandscape
                ? 'border-0 rounded-none'
                : 'border border-slate-800/80 rounded-xl'
          }`}
        >
          {children}
        </div>
      </div>
    </div>
  );
};

