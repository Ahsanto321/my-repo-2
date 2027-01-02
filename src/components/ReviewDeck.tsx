import { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { ClientReview } from '../data/tangent';
import { playClickSound } from '../lib/sound';

export function ReviewDeck({ reviews }: { reviews: ClientReview[] }) {
  const [active, setActive] = useState(0);
  const total = reviews.length;

  const goNext = () => {
    setActive((prev) => (prev + 1) % total);
    playClickSound('switch');
  };

  const goPrev = () => {
    setActive((prev) => (prev - 1 + total) % total);
    playClickSound('switch');
  };

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
      <div className="space-y-6 lg:col-span-4">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-tangent-gold-ink">
          Client Voices
        </p>
        <h2 className="font-display text-[clamp(2rem,3.8vw,3.1rem)] leading-[1.08] text-ink">
          What Thane builders say.
        </h2>
        <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
          Tap the card stack or use the arrows to cycle through direct feedback from developments we serve.
        </p>
        <div className="flex items-center gap-3 pt-2">
          <button
            type="button"
            data-silent
            onClick={goPrev}
            aria-label="Previous client review"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#2C3F5E] bg-[#162338] text-[#F4F1EA] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_8px_18px_-8px_rgba(2,6,14,0.85)] transition-all hover:-translate-y-0.5 hover:border-[#FCCC00] hover:bg-[#FCCC00] hover:text-[#0B121E] active:scale-90"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            data-silent
            onClick={goNext}
            aria-label="Next client review"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[#FCCC00] text-[#0B121E] shadow-[0_10px_22px_-10px_rgba(2,6,14,0.85)] transition-all hover:-translate-y-0.5 hover:bg-[#F4F1EA] hover:text-[#0B121E] active:scale-90"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
          <span className="ml-2 text-xs font-semibold text-ink-muted tabular-nums">
            0{active + 1} / 0{total}
          </span>
        </div>
      </div>

      {/* Stacked kinetic card deck */}
      <div className="relative min-h-[290px] sm:min-h-[270px] lg:col-span-8">
        {reviews.map((review, idx) => {
          const offset = (idx - active + total) % total;
          const isFront = offset === 0;
          const translateY = offset * 14;
          const translateX = offset * 18;
          const rotate = offset === 0 ? 0 : offset === 1 ? 2.2 : -1.8;
          const scale = 1 - offset * 0.045;
          const zIndex = total - offset;

          return (
            <button
              key={review.id}
              type="button"
              data-silent
              onClick={goNext}
              aria-label={`Read next review after ${review.author}`}
              style={{
                transform: `translate3d(${translateX}px, ${translateY}px, 0) rotate(${rotate}deg) scale(${scale})`,
                zIndex,
                opacity: isFront ? 1 : Math.max(0.55, 1 - offset * 0.28),
              }}
              className={`absolute inset-x-0 top-0 flex min-h-[250px] w-full max-w-[680px] cursor-pointer flex-col justify-between gap-8 border p-7 text-left transition-all duration-400 ease-out sm:p-10 ${
                isFront
                  ? 'border-[#FCCC00]/50 bg-[#162338] shadow-[inset_0_1px_0_rgba(215,228,245,0.14),0_34px_70px_-20px_rgba(2,6,14,0.92)] hover:border-[#FCCC00]/80'
                  : 'border-[#223048] bg-[#0F1828] shadow-[inset_0_1px_0_rgba(215,228,245,0.06),0_20px_40px_-16px_rgba(2,6,14,0.85)] hover:border-[#3A5278]'
              }`}
            >
              <p className="font-display text-xl leading-snug text-ink sm:text-2xl lg:text-[26px]">
                “{review.quote}”
              </p>
              <div className="flex items-end justify-between border-t border-line pt-4">
                <div>
                  <div className="font-display text-2xl text-ink">
                    {review.author}
                  </div>
                  {review.organization && (
                    <div className="mt-0.5 text-sm text-ink-muted">
                      {review.organization}
                    </div>
                  )}
                </div>
                <span className="text-xs font-semibold uppercase tracking-[0.08em] text-tangent-gold-ink">
                  {isFront ? 'Next review →' : `0${idx + 1}`}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
