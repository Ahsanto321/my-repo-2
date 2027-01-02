import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { FaqItem } from '../data/tangent';

interface FaqAccordionProps {
  items: FaqItem[];
}

export function FaqAccordion({ items }: FaqAccordionProps) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <div className="border-t border-line divide-y divide-line">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id} className="py-1">
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : item.id)}
              aria-expanded={isOpen}
              className="w-full min-h-[48px] py-4 sm:py-5 flex items-center justify-between gap-4 sm:gap-6 text-left group cursor-pointer active:scale-[0.995] transition-transform"
            >
              <span className="font-display text-base sm:text-xl font-semibold text-ink group-hover:text-tangent-gold-ink transition-colors leading-snug">
                {item.question}
              </span>
              <ChevronDown
                className={`w-5 h-5 shrink-0 text-ink-muted transition-transform duration-300 ${
                  isOpen ? 'rotate-180 text-tangent-gold-ink' : ''
                }`}
              />
            </button>
            <div
              className={`grid transition-[grid-template-rows,opacity] duration-250 ease-out ${
                isOpen ? 'grid-rows-[1fr] opacity-100 pb-5' : 'grid-rows-[0fr] opacity-0'
              }`}
            >
              <div className="overflow-hidden">
                <p className="text-sm sm:text-base leading-relaxed text-ink-muted max-w-3xl">
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
