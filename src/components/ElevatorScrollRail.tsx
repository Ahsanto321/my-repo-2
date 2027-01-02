import { useEffect, useState } from 'react';
import { scrollToElement, scrollToTop } from '../lib/motion';
import { playClickSound } from '../lib/sound';

const SECTIONS = [
  { id: 'hero-stage', num: '01', label: 'Overview' },
  { id: 'systems-showcase', num: '02', label: 'Systems' },
  { id: 'interactive-3d-stage', num: '03', label: '3D View' },
  { id: 'plot-compare', num: '04', label: 'Comparison' },
  { id: 'delivery-sequence', num: '05', label: 'Delivery' },
];

export function ElevatorScrollRail() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 220);
      const mid = window.scrollY + window.innerHeight * 0.4;
      let current = 0;
      SECTIONS.forEach((s, idx) => {
        const el = document.getElementById(s.id);
        if (el && el.offsetTop <= mid) {
          current = idx;
        }
      });
      setActiveIdx(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const jumpTo = (id: string, idx: number) => {
    playClickSound('switch');
    if (idx === 0) scrollToTop(false);
    else scrollToElement(id);
  };

  return (
    <aside
      aria-label="Section index"
      className={`fixed top-1/2 right-5 z-40 hidden -translate-y-1/2 flex-col items-end gap-2 transition-opacity duration-300 xl:flex ${
        visible ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
    >
      {SECTIONS.map((sec, idx) => {
        const active = idx === activeIdx;
        return (
          <button
            key={sec.id}
            type="button"
            data-silent
            onClick={() => jumpTo(sec.id, idx)}
            aria-label={`Jump to ${sec.label}`}
            className="group flex cursor-pointer items-center gap-2.5 py-0.5"
          >
            <span
              className={`text-[10px] font-semibold transition-opacity duration-150 ${
                active
                  ? 'opacity-100 rounded-sm bg-[#15181E] border border-white/15 px-2 py-0.5 text-[#FCCC00]'
                  : 'opacity-0 rounded-sm bg-[#15181E] border border-white/15 px-2 py-0.5 text-ink group-hover:opacity-100'
              }`}
            >
              {sec.label}
            </span>
            <span
              className={`block h-[2px] transition-all duration-200 ${
                active
                  ? 'w-7 bg-[#FCCC00]'
                  : 'w-3.5 bg-white/35 group-hover:w-5 group-hover:bg-white'
              }`}
            />
          </button>
        );
      })}
    </aside>
  );
}
