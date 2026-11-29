import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { COACHING_PROGRAMS } from '../data/landingData.ts';
import type { ProgramCategory, TrainingPreference } from '../types.ts';
import { SafeImage } from './SafeImage.tsx';

interface ProgramsSectionProps {
  onSelectProgram: (preference: TrainingPreference, programTitle: string) => void;
}

const FILTER_TABS: { id: ProgramCategory; label: string }[] = [
  { id: 'all', label: 'All Programs' },
  { id: 'one-on-one', label: '1-on-1 & Couples' },
  { id: 'group', label: 'Group & Classes' },
  { id: 'online', label: 'Online Coaching' },
];

export function ProgramsSection({ onSelectProgram }: ProgramsSectionProps) {
  const [activeFilter, setActiveFilter] = useState<ProgramCategory>('all');

  const visiblePrograms =
    activeFilter === 'all'
      ? COACHING_PROGRAMS
      : COACHING_PROGRAMS.filter((p) => p.category === activeFilter);

  return (
    <section id="programs" className="py-20 sm:py-28 bg-[#FAFAF5] border-y border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#4285E8] tracking-wide mb-3">
              Coaching Programs
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#202B3C] headline-balance">
              Structured Coaching Built Around How You Like to Train.
            </h2>
            <p className="mt-4 text-base sm:text-lg text-[#202B3C]/75 leading-relaxed">
              Whether you thrive in private one-on-one coaching, small-group accountability,
              partner sessions, or guided online workouts, every option includes clear structure
              and personal attention.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter coaching programs"
            className="inline-flex flex-wrap items-center gap-1 p-1.5 bg-[#F4F6F8] border border-slate-200/80 rounded-2xl self-start"
          >
            {FILTER_TABS.map((tab) => {
              const isActive = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(tab.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-white text-[#202B3C] shadow-xs'
                      : 'text-[#202B3C]/70 hover:text-[#202B3C]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visiblePrograms.map((program) => (
            <article
              key={program.id}
              className="flex flex-col justify-between bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-[0_8px_30px_rgb(32,43,60,0.04)] hover:shadow-[0_14px_38px_rgb(32,43,60,0.08)] transition-shadow duration-200"
            >
              <div>
                {program.image ? (
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#F4F6F8]">
                    <SafeImage
                      src={program.image}
                      alt={program.imageAlt || program.title}
                      fallbackTitle={program.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : null}

                <div className="p-6 sm:p-7">
                  <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#202B3C]/55 mb-2">
                    <span className="tabular-nums">{program.code}. Program</span>
                    <span>{program.mappedPreference}</span>
                  </div>

                  <h3 className="font-display text-xl font-bold text-[#202B3C] tracking-tight">
                    {program.title}
                  </h3>

                  <p className="mt-2.5 text-sm sm:text-base text-[#202B3C]/75 leading-relaxed">
                    {program.summary}
                  </p>

                  <ul className="mt-5 pt-5 border-t border-slate-100 space-y-2.5">
                    {program.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm text-[#202B3C]/85"
                      >
                        <Check
                          className="w-4 h-4 text-[#4285E8] mt-0.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="px-6 sm:px-7 pb-6 sm:pb-7 pt-2">
                <button
                  type="button"
                  onClick={() => onSelectProgram(program.mappedPreference, program.title)}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-[#EAF4FF] hover:bg-[#4285E8] text-[#202B3C] hover:text-white font-semibold text-sm transition-colors duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4285E8]"
                >
                  <span>GET STARTED</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
