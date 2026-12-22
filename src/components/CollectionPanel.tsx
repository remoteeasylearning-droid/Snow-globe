import { RotateCcw, Sparkles } from 'lucide-react';
import { PREDICTIONS, PredictionItem } from '../data/predictions';
import { PredictionArtwork } from './PredictionArtwork';

interface CollectionPanelProps {
  discoveredIds: number[];
  activeId: number | null;
  lastUnlockedId: number | null;
  cycleCompletedOnce: boolean;
  onSelectDiscovered: (item: PredictionItem) => void;
  onResetGame: () => void;
}

/**
 * Compact frosted panel «Мої зимові дива» displaying unlocked wonder icons
 * and progress toward discovering all 15 predictions.
 * Never reveals locked prediction names or texts ahead of time.
 */
export function CollectionPanel({
  discoveredIds,
  activeId,
  lastUnlockedId,
  cycleCompletedOnce,
  onSelectDiscovered,
  onResetGame,
}: CollectionPanelProps) {
  const discoveredSet = new Set(discoveredIds);
  const count = discoveredIds.length;
  const total = PREDICTIONS.length;
  const progressPercent = Math.round((count / total) * 100);

  return (
    <section
      aria-labelledby="collection-heading"
      className="relative z-10 w-full max-w-[1120px] mx-auto px-4 sm:px-6 pb-8 pt-2"
    >
      <div
        className="rounded-3xl p-5 sm:p-6 md:px-7 md:py-6 border border-white/80"
        style={{
          background:
            'linear-gradient(155deg, rgba(255,255,255,0.78) 0%, rgba(244,248,255,0.72) 55%, rgba(238,233,252,0.72) 100%)',
          boxShadow: '0 16px 42px -20px rgba(68, 86, 134, 0.22)',
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
        }}
      >
        {/* Top row: heading, live count & optional restart button */}
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2 mb-4">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2
              id="collection-heading"
              className="font-display text-lg sm:text-xl font-bold text-[#223152] tracking-tight"
            >
              Мої зимові дива
            </h2>
            <span aria-hidden="true" className="text-[#b6c2d6] hidden sm:inline">
              ·
            </span>
            <p className="text-sm sm:text-[15px] text-[#4a5c7e] tabular-nums">
              {count === 0
                ? 'Тут з’являтимуться твої відкриті дива (0 із 15)'
                : `Ти відкрив/відкрила ${count} із ${total} зимових див!`}
            </p>
          </div>

          {count > 0 && (
            <button
              type="button"
              onClick={onResetGame}
              className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-medium text-[#5c6f94] hover:text-[#2a3b61] transition-colors whitespace-nowrap shrink-0 min-h-[36px] px-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9e8ad6] rounded-lg"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Почати знову
            </button>
          )}
        </div>

        {/* Hairline delicate winter progress track */}
        <div
          className="h-1.5 w-full rounded-full bg-[#e3ecf7] overflow-hidden mb-5"
          role="progressbar"
          aria-valuenow={count}
          aria-valuemin={0}
          aria-valuemax={total}
          aria-label={`Відкрито ${count} із ${total} зимових див`}
        >
          <div
            className="h-full rounded-full transition-all duration-700 ease-out"
            style={{
              width: `${progressPercent}%`,
              background:
                'linear-gradient(90deg, #86bee8 0%, #a896e0 62%, #e6b850 100%)',
            }}
          />
        </div>

        {/* 15 miniature charm slots — ordered consistently once unlocked, mysterious otherwise */}
        <div className="grid grid-cols-5 sm:grid-cols-8 lg:grid-cols-15 gap-2.5 sm:gap-3 justify-items-center">
          {PREDICTIONS.map((item) => {
            const isUnlocked = discoveredSet.has(item.id);
            const isActive = activeId === item.id;
            const isNewlyUnlocked = lastUnlockedId === item.id;

            if (isUnlocked) {
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectDiscovered(item)}
                  title={item.title}
                  aria-label={`Переглянути відкрите диво: ${item.title}`}
                  className={`group relative w-12 h-12 sm:w-[52px] sm:h-[52px] lg:w-12 lg:h-12 xl:w-[52px] xl:h-[52px] rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8c74c8] focus-visible:ring-offset-2 ${
                    isNewlyUnlocked ? 'animate-charm-pop' : ''
                  } ${
                    isActive
                      ? 'scale-108 shadow-[0_6px_18px_rgba(128,112,196,0.34)]'
                      : 'hover:scale-108 shadow-[0_4px_12px_rgba(88,104,152,0.18)]'
                  }`}
                  style={{
                    background:
                      'linear-gradient(145deg, #ffffff 0%, #edf4fc 55%, #eae3f8 100%)',
                    border: isActive
                      ? '2px solid #d9a641'
                      : '1.5px solid rgba(255,255,255,0.95)',
                  }}
                >
                  <div className="w-[88%] h-[88%] rounded-full overflow-hidden flex items-center justify-center">
                    <PredictionArtwork item={item} variant="icon" />
                  </div>
                </button>
              );
            }

            return (
              <div
                key={item.id}
                aria-label="Невідоме зимове диво"
                className="w-12 h-12 sm:w-[52px] sm:h-[52px] lg:w-12 lg:h-12 xl:w-[52px] xl:h-[52px] rounded-full flex items-center justify-center border border-[#d6e0f0]/90 bg-gradient-to-br from-white/75 to-[#e6ecf8]/70 text-[#a5b3cb]"
              >
                <span className="font-display text-sm font-semibold select-none" aria-hidden="true">
                  ?
                </span>
              </div>
            );
          })}
        </div>

        {/* Celebratory quiet note when all 15 wonders are collected */}
        {cycleCompletedOnce && count === total && (
          <div className="mt-5 flex items-center justify-center gap-2 text-center text-sm sm:text-[15px] font-medium text-[#5c488f]">
            <Sparkles className="w-4 h-4 text-[#d6a235] shrink-0" aria-hidden="true" />
            <span>
              Браво! Усі 15 зимових див зібрано! Струси кулю, щоб почати новий чарівний цикл.
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
