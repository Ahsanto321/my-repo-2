import { lazy, Suspense, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { ParkingSystem } from '../data/tangent';

const ProductSceneController = lazy(
  () => import('./three/ProductSceneController')
);

interface SystemWalkthroughModalProps {
  isOpen: boolean;
  initialSystemId?: ParkingSystem['id'];
  onClose: () => void;
  onRequestQuote: (systemName: string) => void;
}

export function SystemWalkthroughModal({
  isOpen,
  initialSystemId = 'stackpark',
  onClose,
  onRequestQuote,
}: SystemWalkthroughModalProps) {
  const [activeId, setActiveId] = useState<ParkingSystem['id']>(initialSystemId);

  useEffect(() => {
    setActiveId(initialSystemId);
  }, [initialSystemId, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-0 sm:p-5 bg-[#141414]/82"
      role="dialog"
      aria-modal="true"
      aria-labelledby="walkthrough-modal-title"
      onClick={onClose}
    >
      <div
        className="modal-reveal relative flex max-h-[94svh] w-full max-w-6xl flex-col overflow-hidden rounded-t-2xl sm:rounded-2xl border border-white/15 bg-[#141414] text-[#F7F6F2] shadow-2xl pb-[env(safe-area-inset-bottom)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-3.5 sm:px-7">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#FCCC00]">
              Interactive Engineering View
            </p>
            <h2
              id="walkthrough-modal-title"
              className="mt-0.5 font-display text-xl text-white sm:text-2xl"
            >
              3D System Demonstration
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close 3D system demonstration"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/25 text-[#F7F6F2] transition-colors hover:border-[#FCCC00] hover:text-[#FCCC00]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          <Suspense
            fallback={
              <div className="flex h-[500px] w-full flex-col items-center justify-center bg-[#141414] text-[#EEEDE8]/70">
                <div className="h-8 w-8 animate-spin border-2 border-[#FCCC00] border-t-transparent" />
                <p className="mt-4 text-xs font-semibold uppercase tracking-[0.12em]">
                  Loading 3D scene
                </p>
              </div>
            }
          >
            <ProductSceneController
              activeSystem={activeId}
              onSystemChange={setActiveId}
              variant="modal"
              onRequestQuote={(systemName) => {
                onClose();
                onRequestQuote(systemName);
              }}
            />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
