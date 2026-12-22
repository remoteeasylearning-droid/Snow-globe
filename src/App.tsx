import { useCallback, useEffect, useRef, useState } from 'react';
import { Sparkles, Volume2, VolumeX } from 'lucide-react';
import { PREDICTIONS, PredictionItem } from './data/predictions';
import { soundEngine } from './utils/soundEngine';
import { AmbientSnow } from './components/AmbientSnow';
import { SnowGlobe } from './components/SnowGlobe';
import { CollectionPanel } from './components/CollectionPanel';

const STORAGE_KEY = 'snow_globe_wonders_v1';
const SHAKE_DURATION_MS = 2400;

interface SavedState {
  discoveredIds: number[];
  queueIds: number[];
  lastPredictionId: number | null;
  soundEnabled: boolean;
}

/** Fisher–Yates shuffle returning a new randomized list of prediction IDs */
function createShuffledIds(avoidFirstId: number | null): number[] {
  const ids = PREDICTIONS.map((p) => p.id);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  // Never start a fresh cycle with the exact same prediction that was just shown
  if (avoidFirstId !== null && ids.length > 1 && ids[0] === avoidFirstId) {
    const swapIdx = 1 + Math.floor(Math.random() * (ids.length - 1));
    [ids[0], ids[swapIdx]] = [ids[swapIdx], ids[0]];
  }
  return ids;
}

function loadSavedState(): SavedState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedState>;
    const validIds = new Set(PREDICTIONS.map((p) => p.id));
    const discoveredIds = Array.isArray(parsed.discoveredIds)
      ? parsed.discoveredIds.filter((id) => typeof id === 'number' && validIds.has(id))
      : [];
    const queueIds = Array.isArray(parsed.queueIds)
      ? parsed.queueIds.filter((id) => typeof id === 'number' && validIds.has(id))
      : [];
    const lastPredictionId =
      typeof parsed.lastPredictionId === 'number' && validIds.has(parsed.lastPredictionId)
        ? parsed.lastPredictionId
        : null;
    const soundEnabled = typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true;
    return { discoveredIds, queueIds, lastPredictionId, soundEnabled };
  } catch {
    return null;
  }
}

export default function App() {
  const initialRef = useRef<SavedState | null>(null);
  if (initialRef.current === null && typeof window !== 'undefined') {
    initialRef.current = loadSavedState() ?? {
      discoveredIds: [],
      queueIds: createShuffledIds(null),
      lastPredictionId: null,
      soundEnabled: true,
    };
  }

  const initial = initialRef.current ?? {
    discoveredIds: [],
    queueIds: createShuffledIds(null),
    lastPredictionId: null,
    soundEnabled: true,
  };

  const [soundEnabled, setSoundEnabled] = useState<boolean>(initial.soundEnabled);
  const [discoveredIds, setDiscoveredIds] = useState<number[]>(initial.discoveredIds);
  const [queueIds, setQueueIds] = useState<number[]>(
    initial.queueIds.length > 0 ? initial.queueIds : createShuffledIds(initial.lastPredictionId)
  );
  const [lastPredictionId, setLastPredictionId] = useState<number | null>(
    initial.lastPredictionId
  );

  const [currentPrediction, setCurrentPrediction] = useState<PredictionItem | null>(null);
  const [isShaking, setIsShaking] = useState(false);
  const [revealKey, setRevealKey] = useState(0);
  const [lastUnlockedId, setLastUnlockedId] = useState<number | null>(null);
  const [cycleNotice, setCycleNotice] = useState(false);

  const shakeTimerRef = useRef<number | null>(null);

  // Sync sound engine enabled preference
  useEffect(() => {
    soundEngine.setEnabled(soundEnabled);
  }, [soundEnabled]);

  // Persist progress locally (no registration, no server storage)
  useEffect(() => {
    try {
      const payload: SavedState = {
        discoveredIds,
        queueIds,
        lastPredictionId,
        soundEnabled,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota or private mode restrictions
    }
  }, [discoveredIds, queueIds, lastPredictionId, soundEnabled]);

  // Clean up any active timer on unmount
  useEffect(() => {
    return () => {
      if (shakeTimerRef.current !== null) {
        window.clearTimeout(shakeTimerRef.current);
      }
    };
  }, []);

  const triggerShake = useCallback(() => {
    if (isShaking) return;

    setIsShaking(true);
    setCycleNotice(false);
    soundEngine.playShake();

    // Prepare next prediction from the non-repeating shuffled cycle
    let nextQueue = [...queueIds];
    let startedNewCycle = false;

    if (nextQueue.length === 0) {
      nextQueue = createShuffledIds(lastPredictionId);
      startedNewCycle = true;
    }

    // Extra safety: never show the exact same prediction twice in a row
    if (nextQueue[0] === lastPredictionId && nextQueue.length > 1) {
      const swapIdx = 1 + Math.floor(Math.random() * (nextQueue.length - 1));
      [nextQueue[0], nextQueue[swapIdx]] = [nextQueue[swapIdx], nextQueue[0]];
    }

    const chosenId = nextQueue.shift() as number;
    const chosenItem = PREDICTIONS.find((p) => p.id === chosenId) ?? PREDICTIONS[0];

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const waitMs = reducedMotion ? 450 : SHAKE_DURATION_MS;

    shakeTimerRef.current = window.setTimeout(() => {
      shakeTimerRef.current = null;
      setQueueIds(nextQueue);
      setLastPredictionId(chosenItem.id);
      setCurrentPrediction(chosenItem);
      setRevealKey((prev) => prev + 1);
      setIsShaking(false);

      // Update collection of discovered wonders
      setDiscoveredIds((prev) => {
        if (prev.includes(chosenItem.id)) {
          soundEngine.playRevealChime();
          return prev;
        }
        const updated = [...prev, chosenItem.id];
        setLastUnlockedId(chosenItem.id);
        if (updated.length === PREDICTIONS.length) {
          soundEngine.playCollectionComplete();
          setCycleNotice(true);
        } else {
          soundEngine.playRevealChime();
        }
        return updated;
      });

      if (startedNewCycle) {
        setCycleNotice(false);
      }
    }, waitMs);
  }, [isShaking, lastPredictionId, queueIds]);

  const handleSelectDiscovered = useCallback(
    (item: PredictionItem) => {
      if (isShaking) return;
      soundEngine.playCharmTap();
      setCurrentPrediction(item);
      setRevealKey((prev) => prev + 1);
      setLastUnlockedId(null);
    },
    [isShaking]
  );

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundEngine.setEnabled(next);
      if (next) {
        soundEngine.playCharmTap();
      }
      return next;
    });
  };

  const handleResetGame = () => {
    if (shakeTimerRef.current !== null) {
      window.clearTimeout(shakeTimerRef.current);
      shakeTimerRef.current = null;
    }
    setIsShaking(false);
    setCurrentPrediction(null);
    setDiscoveredIds([]);
    setQueueIds(createShuffledIds(null));
    setLastPredictionId(null);
    setLastUnlockedId(null);
    setCycleNotice(false);
    soundEngine.playCharmTap();
  };

  return (
    <div className="relative min-h-screen flex flex-col justify-between overflow-x-clip">
      {/* Gentle ambient falling snow & twinkling stars */}
      <AmbientSnow />

      {/* Minimal Top Bar: Brand wordmark + Sound Toggle */}
      <header className="relative z-20 w-full max-w-[1160px] mx-auto px-4 sm:px-6 h-16 sm:h-[72px] flex items-center justify-between gap-4">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-display text-base sm:text-lg font-bold tracking-tight text-[#253559] whitespace-nowrap shrink-0 truncate"
        >
          Снігова куля передбачень
        </a>

        <button
          type="button"
          onClick={handleToggleSound}
          aria-pressed={soundEnabled}
          aria-label={soundEnabled ? 'Вимкнути звук' : 'Увімкнути звук'}
          className="inline-flex items-center gap-2 min-h-[42px] px-3.5 rounded-full text-xs sm:text-sm font-semibold text-[#33466d] bg-white/75 hover:bg-white border border-white/90 shadow-[0_6px_18px_-8px_rgba(68,86,134,0.22)] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8d76cc]"
        >
          {soundEnabled ? (
            <>
              <Volume2 className="w-4 h-4 text-[#7c66c2]" aria-hidden="true" />
              <span>Звук увімк.</span>
            </>
          ) : (
            <>
              <VolumeX className="w-4 h-4 text-[#8c9ab5]" aria-hidden="true" />
              <span>Звук вимк.</span>
            </>
          )}
        </button>
      </header>

      {/* Main Magical Stage: Snow Globe Focal Anchor + Prediction Copy & Action */}
      <main
        id="top"
        className="relative z-10 flex-1 w-full max-w-[1160px] mx-auto px-4 sm:px-6 py-4 sm:py-6 lg:py-8 flex flex-col justify-center"
      >
        <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-8 sm:gap-10 lg:gap-14 items-center">
          {/* Mobile Title Header (hidden on desktop where it sits beside the globe) */}
          <div className="lg:hidden text-center max-w-xl mx-auto">
            <h1 className="font-display text-[28px] sm:text-4xl font-bold leading-tight text-[#1e2d4d] [text-wrap:balance]">
              Снігова куля передбачень
            </h1>
            <p className="mt-2 text-base sm:text-lg font-medium text-[#6c5ea3]">
              Струси зиму — спіймай своє диво!
            </p>
          </div>

          {/* Dominant Visual Focal Anchor: Interactive Crystal Snow Globe */}
          <div className="flex flex-col items-center justify-center order-2 lg:order-1">
            <SnowGlobe
              prediction={currentPrediction}
              isShaking={isShaking}
              revealKey={revealKey}
              onManualShake={triggerShake}
            />
            <p className="mt-3 text-xs sm:text-[13px] font-medium text-[#637499] text-center select-none">
              {isShaking
                ? 'Сніг кружляє… готуємо твоє диво!'
                : 'Натисни кнопку або порухай кулю мишкою чи пальцем'}
            </p>
          </div>

          {/* Right Column: Title, Intro / Simultaneous Revealed Prediction & Primary CTA */}
          <div className="flex flex-col items-center lg:items-start text-center lg:text-left order-3 lg:order-2 max-w-[500px] mx-auto lg:mx-0">
            {/* Desktop Title & Subtitle */}
            <div className="hidden lg:block mb-7">
              <h1 className="font-display text-[40px] xl:text-[46px] font-bold leading-[1.15] text-[#1e2d4d] [text-wrap:balance]">
                Снігова куля передбачень
              </h1>
              <p className="mt-3 text-xl font-medium text-[#6c5ea3]">
                Струси зиму — спіймай своє диво!
              </p>
            </div>

            {/* Dynamic Result / Intro Area (synchronized with globe interior!) */}
            <div className="w-full min-h-[156px] sm:min-h-[172px] flex flex-col justify-center">
              {isShaking ? (
                <div
                  key="shaking"
                  className="animate-reveal-copy rounded-3xl px-6 py-7 border border-white/85 bg-white/65 shadow-[0_14px_38px_-18px_rgba(74,92,140,0.22)]"
                  style={{ backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)' }}
                >
                  <p className="font-display text-xl sm:text-2xl font-bold text-[#3a4a72] mb-2">
                    Закружляла хуртовина…
                  </p>
                  <p className="text-[15px] sm:text-base text-[#5a6c8e] leading-relaxed">
                    Блискітки збираються докупи — за мить з’явиться твоє особливе зимове диво!
                  </p>
                </div>
              ) : currentPrediction ? (
                <div
                  key={revealKey}
                  aria-live="polite"
                  className="animate-reveal-copy rounded-3xl px-6 py-6 sm:px-7 sm:py-7 border border-white/90 bg-white/80 shadow-[0_18px_46px_-20px_rgba(74,92,140,0.25)]"
                  style={{ backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)' }}
                >
                  <div className="flex items-center justify-center lg:justify-start gap-2 text-xs sm:text-[13px] font-semibold text-[#846ec4] mb-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#d6a235]" aria-hidden="true" />
                    <span>{currentPrediction.title}</span>
                  </div>
                  <p className="font-display text-xl sm:text-[23px] font-bold leading-[1.42] text-[#1f2f52] [text-wrap:balance]">
                    «{currentPrediction.text}»
                  </p>
                  <p className="mt-4 pt-3.5 border-t border-[#e5ecf6] text-sm font-semibold text-[#5f7298]">
                    Твоє зимове диво вже тут!
                  </p>
                </div>
              ) : (
                <div
                  key="intro"
                  className="animate-reveal-copy rounded-3xl px-6 py-6 sm:px-7 sm:py-7 border border-white/85 bg-white/70 shadow-[0_14px_38px_-18px_rgba(74,92,140,0.18)]"
                  style={{ backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)' }}
                >
                  <p className="text-[16px] sm:text-lg leading-[1.65] text-[#314266]">
                    У цій кулі заховалися 15 маленьких зимових див. Струси її, і вона відкриє тобі
                    одне особливе передбачення!
                  </p>
                </div>
              )}
            </div>

            {/* Single Dominant Primary CTA Button */}
            <div className="mt-6 sm:mt-7 w-full sm:w-auto flex flex-col items-center lg:items-start gap-3">
              <button
                type="button"
                onClick={triggerShake}
                disabled={isShaking}
                className="relative overflow-hidden w-full sm:w-auto inline-flex items-center justify-center gap-2.5 min-h-[54px] px-9 py-3.5 rounded-full font-display text-[15px] sm:text-base font-bold tracking-wide text-white shadow-[0_14px_28px_-10px_rgba(98,82,166,0.52)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_34px_-10px_rgba(98,82,166,0.62)] active:translate-y-0 active:scale-[0.98] disabled:opacity-75 disabled:cursor-wait disabled:hover:translate-y-0 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#c9bcee] whitespace-nowrap"
                style={{
                  background: isShaking
                    ? 'linear-gradient(125deg, #8b9fc8 0%, #9b8ed0 100%)'
                    : 'linear-gradient(125deg, #6b9fd8 0%, #8674cc 58%, #9f7cc7 100%)',
                }}
              >
                <Sparkles className="w-4.5 h-4.5 text-[#ffe7a3] shrink-0" aria-hidden="true" />
                <span>
                  {isShaking
                    ? 'Диво вже поруч…'
                    : currentPrediction
                      ? 'СТРУСИТИ ЩЕ РАЗ'
                      : 'СТРУСИТИ КУЛЮ'}
                </span>
              </button>

              {cycleNotice && !isShaking && (
                <p className="text-xs sm:text-sm font-medium text-[#6c55ab]">
                  Усі 15 див відкрито! Наступне струшування почне новий цикл.
                </p>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Collection Panel «Мої зимові дива» */}
      <CollectionPanel
        discoveredIds={discoveredIds}
        activeId={currentPrediction?.id ?? null}
        lastUnlockedId={lastUnlockedId}
        cycleCompletedOnce={discoveredIds.length === PREDICTIONS.length}
        onSelectDiscovered={handleSelectDiscovered}
        onResetGame={handleResetGame}
      />

      {/* Quiet Footer Disclaimer */}
      <footer className="relative z-10 w-full text-center px-4 pb-5 pt-1">
        <p className="text-xs text-[#6d7d9e]">
          Добра інтерактивна гра для розваги та гарного настрою · Без реєстрації та збереження даних на сервері
        </p>
      </footer>
    </div>
  );
}
