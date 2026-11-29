import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '../data/landingData.ts';

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section id="faq" className="py-20 sm:py-28 bg-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-sm font-semibold text-[#4285E8] tracking-wide mb-3">
            Frequently Asked Questions
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#202B3C] headline-balance">
            Everything You Want to Know Before Starting.
          </h2>
          <p className="mt-3 text-base text-[#202B3C]/75">
            Clear answers about training options, beginners, nutrition guidance, and how the Free
            Intro consultation works.
          </p>
        </div>

        <div className="divide-y divide-slate-200 border border-slate-200 rounded-3xl bg-[#FAFAF5]/60 overflow-hidden">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id} className="bg-white first:rounded-t-3xl last:rounded-b-3xl">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${item.id}`}
                  onClick={() => toggleItem(item.id)}
                  className="w-full px-6 sm:px-8 py-5 sm:py-6 flex items-center justify-between gap-4 text-left hover:bg-[#F4F6F8]/60 transition-colors cursor-pointer"
                >
                  <span className="font-display font-semibold text-base sm:text-lg text-[#202B3C]">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#4285E8] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {isOpen && (
                  <div
                    id={`faq-panel-${item.id}`}
                    className="px-6 sm:px-8 pb-6 pt-1 text-sm sm:text-base text-[#202B3C]/75 leading-relaxed"
                  >
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
