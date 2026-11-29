import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  Calendar,
  Check,
  ClipboardCheck,
  Clock,
  Compass,
  Dumbbell,
  HeartHandshake,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
  ShieldCheck,
  Target,
  TrendingUp,
  Users,
  Utensils,
} from 'lucide-react';
import { motion } from 'motion/react';
import { ConsultationForm } from './components/ConsultationForm.tsx';
import { FaqSection } from './components/FaqSection.tsx';
import {
  LegalAndSetupModals,
  type ActiveModalType,
} from './components/LegalAndSetupModals.tsx';
import { Navbar } from './components/Navbar.tsx';
import { ProgramsSection } from './components/ProgramsSection.tsx';
import { SafeImage } from './components/SafeImage.tsx';
import { TestimonialsCarousel } from './components/TestimonialsCarousel.tsx';
import {
  APPROVED_TRANSFORMATIONS,
  BRAND_INFO,
  NUTRITION_PILLARS,
  PROCESS_STEPS,
  STRUGGLE_CHALLENGES,
  STUDIO_IMAGES,
  WHY_CHOOSE_BENEFITS,
} from './data/landingData.ts';
import type { IntegrationStatus, TrainingPreference } from './types.ts';
import { initAnalytics, trackEvent } from './utils/analytics.ts';

function ProcessStepIcon({
  name,
}: {
  name: 'target' | 'clipboard' | 'calendar' | 'utensils' | 'trending' | 'refresh';
}) {
  const cls = 'w-5 h-5 text-[#4285E8]';
  switch (name) {
    case 'target':
      return <Target className={cls} aria-hidden="true" />;
    case 'clipboard':
      return <ClipboardCheck className={cls} aria-hidden="true" />;
    case 'calendar':
      return <Calendar className={cls} aria-hidden="true" />;
    case 'utensils':
      return <Utensils className={cls} aria-hidden="true" />;
    case 'trending':
      return <TrendingUp className={cls} aria-hidden="true" />;
    case 'refresh':
      return <RefreshCw className={cls} aria-hidden="true" />;
  }
}

export default function App() {
  const [selectedPreference, setSelectedPreference] =
    useState<TrainingPreference | null>(null);
  const [selectedProgramLabel, setSelectedProgramLabel] = useState<string | null>(
    null
  );
  const [activeModal, setActiveModal] = useState<ActiveModalType>(null);
  const [integrationStatus, setIntegrationStatus] =
    useState<IntegrationStatus | null>(null);

  useEffect(() => {
    initAnalytics();
    fetch('/api/integrations/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: IntegrationStatus | null) => {
        if (data) setIntegrationStatus(data);
      })
      .catch(() => {});
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleBookClick = (sourceLabel = 'cta') => {
    trackEvent('cta_book_click', { source: sourceLabel });
    scrollToSection('consultation');
  };

  const handleSelectProgram = (
    preference: TrainingPreference,
    programTitle: string
  ) => {
    setSelectedPreference(preference);
    setSelectedProgramLabel(programTitle);
    trackEvent('program_selected', { program: programTitle, preference });
    scrollToSection('consultation');
  };

  return (
    <div id="top" className="min-h-screen bg-white text-[#202B3C] pb-16 sm:pb-0">
      <Navbar onBookClick={() => handleBookClick('navbar')} />

      <main>
        {/* 2. HERO SECTION */}
        <section className="relative bg-gradient-to-b from-[#EAF4FF]/65 via-[#FAFAF5] to-white pt-10 pb-16 sm:pt-16 sm:pb-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-6 flex flex-col justify-center"
              >
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm font-semibold text-[#4285E8] mb-5">
                  <span>Teddy Anderson · Head Coach</span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span className="text-[#202B3C]/70">San Leandro, CA &amp; Online</span>
                </div>

                <h1 className="font-display text-[36px] sm:text-[48px] lg:text-[56px] leading-[1.08] font-extrabold tracking-tight text-[#202B3C] headline-balance">
                  Your Stronger, Healthier Body Starts Here.
                </h1>

                <p className="mt-5 text-base sm:text-lg text-[#202B3C]/75 leading-relaxed max-w-xl">
                  Personalized fitness coaching, structured workouts, nutrition guidance, and
                  accountability to help you build sustainable fitness habits and work toward your
                  goals.
                </p>

                <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => handleBookClick('hero_primary')}
                    className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-[#4285E8] hover:bg-[#3170D1] text-white font-semibold text-sm sm:text-base transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-[0_10px_24px_rgba(66,133,232,0.28)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4285E8]"
                  >
                    <span>START YOUR FITNESS JOURNEY</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollToSection('programs')}
                    className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-white hover:bg-[#F4F6F8] text-[#202B3C] border border-slate-200 font-semibold text-sm sm:text-base transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4285E8]"
                  >
                    <span>EXPLORE THE PROGRAMS</span>
                  </button>
                </div>

                <p className="mt-5 text-xs sm:text-sm text-[#202B3C]/65">
                  Complimentary Free Intro consultation · Welcoming studio atmosphere · No contracts
                  or credit card required upfront
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-6 flex"
              >
                <div className="w-full rounded-3xl overflow-hidden border border-slate-200/80 bg-white shadow-[0_20px_50px_rgb(32,43,60,0.08)]">
                  <SafeImage
                    src={STUDIO_IMAGES.hero}
                    alt="Teddy Anderson coaching a client through kettlebell form inside Teddy's Total Body studio"
                    fallbackTitle="Teddy's Total Body Studio"
                    priority
                    className="w-full h-72 sm:h-96 lg:h-full object-cover"
                  />
                </div>
              </motion.div>
            </div>

            {/* Verified Trust Strip Below Hero Split */}
            <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
                <p className="text-xs font-medium text-[#202B3C]/60">Coaching Experience</p>
                <p className="font-display text-lg font-bold text-[#202B3C] mt-1 tabular-nums">
                  Coaching Since 2008
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
                <p className="text-xs font-medium text-[#202B3C]/60">Local Recognition</p>
                <p className="font-display text-lg font-bold text-[#202B3C] mt-1">
                  Best of San Leandro 2025
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
                <p className="text-xs font-medium text-[#202B3C]/60">Public Reviews</p>
                <p className="font-display text-lg font-bold text-[#202B3C] mt-1 tabular-nums">
                  5.0 Rating · ~300 Reviews
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
                <p className="text-xs font-medium text-[#202B3C]/60">Community Retention</p>
                <p className="font-display text-lg font-bold text-[#202B3C] mt-1 tabular-nums">
                  5+ Year Average Member Stay
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. PROBLEM AND SOLUTION SECTION */}
        <section className="py-20 sm:py-28 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mb-12">
              <p className="text-sm font-semibold text-[#4285E8] tracking-wide mb-3">
                Why Most Plans Stall
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#202B3C] headline-balance">
                Struggling to Stay Consistent With Your Fitness Goals?
              </h2>
              <p className="mt-4 text-base sm:text-lg text-[#202B3C]/75 leading-relaxed">
                Most people do not lack effort—they lack a realistic structure built around their
                schedule, movement history, and real life.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {STRUGGLE_CHALLENGES.map((challenge, idx) => (
                <div
                  key={challenge.title}
                  className="p-6 rounded-2xl bg-[#F4F6F8] border border-slate-200/70"
                >
                  <p className="text-xs font-semibold text-[#4285E8] tabular-nums mb-2">
                    0{idx + 1}. Common Roadblock
                  </p>
                  <h3 className="font-display text-lg font-bold text-[#202B3C]">
                    {challenge.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#202B3C]/75 leading-relaxed">
                    {challenge.detail}
                  </p>
                </div>
              ))}
            </div>

            {/* Solution Transition */}
            <div className="mt-12 rounded-3xl bg-[#EAF4FF]/70 border border-[#4285E8]/20 p-7 sm:p-10 lg:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="max-w-2xl">
                <p className="text-sm font-semibold text-[#4285E8] mb-2">
                  The Teddy&apos;s Total Body Approach
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#202B3C] headline-balance">
                  Get the Structure, Guidance and Support You Need.
                </h3>
                <p className="mt-3 text-base text-[#202B3C]/80 leading-relaxed">
                  With personalized training, practical nutrition guidance, and genuine coach
                  accountability, you always know what to do, how to perform each movement safely,
                  and how to stay steady as life gets busy.
                </p>
              </div>
              <div className="shrink-0">
                <button
                  type="button"
                  onClick={() => handleBookClick('problem_solution')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-[#4285E8] hover:bg-[#3170D1] text-white font-semibold text-sm sm:text-base transition-colors whitespace-nowrap cursor-pointer shadow-xs"
                >
                  <span>START YOUR FITNESS JOURNEY</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 4. MEET YOUR COACH — TEDDY ANDERSON */}
        <section id="about-teddy" className="py-20 sm:py-28 bg-[#FAFAF5] border-t border-slate-200/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
              <div className="lg:col-span-5 flex">
                <div className="w-full rounded-3xl overflow-hidden border border-slate-200/80 bg-white shadow-[0_14px_40px_rgb(32,43,60,0.06)]">
                  <SafeImage
                    src={STUDIO_IMAGES.coachPortrait}
                    alt="Teddy Anderson, Founder and Head Coach at Teddy's Total Body in San Leandro"
                    fallbackTitle="Coach Teddy Anderson"
                    className="w-full h-96 lg:h-full object-cover object-top"
                  />
                </div>
              </div>

              <div className="lg:col-span-7 flex flex-col justify-center">
                <p className="text-sm font-semibold text-[#4285E8] tracking-wide mb-3">
                  Meet Your Coach
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#202B3C] headline-balance">
                  Teddy Anderson — Coaching Real People Since 2008.
                </h2>

                <p className="mt-5 text-base sm:text-lg text-[#202B3C]/80 leading-relaxed">
                  Teddy Anderson founded Teddy&apos;s Total Body in San Leandro, California to
                  create a personal training studio where real people can build lasting strength and
                  confidence without feeling intimidated, ignored, or lost in a crowded gym.
                </p>

                <p className="mt-4 text-base text-[#202B3C]/75 leading-relaxed">
                  Rather than forcing every client into a one-size-fits-all routine, Teddy and his
                  team learn your background, schedule, and goals first—frequently working with
                  busy adults and women aged 35 to 65 who want sustainable fat loss, functional
                  strength, and steady accountability.
                </p>

                <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-5 rounded-2xl bg-white border border-slate-200/80">
                    <h3 className="font-display font-bold text-base text-[#202B3C]">
                      Coaching Philosophy
                    </h3>
                    <p className="mt-1.5 text-sm text-[#202B3C]/75 leading-relaxed">
                      Meet you where you are, teach proper movement form, and scale every workout
                      so progress feels achievable.
                    </p>
                  </div>
                  <div className="p-5 rounded-2xl bg-white border border-slate-200/80">
                    <h3 className="font-display font-bold text-base text-[#202B3C]">
                      Verified Track Record
                    </h3>
                    <p className="mt-1.5 text-sm text-[#202B3C]/75 leading-relaxed">
                      Coaching professionally since 2008, Best of San Leandro 2025 for Personal
                      Training, and 5.0 public rating across nearly 300 Google &amp; Yelp reviews.
                    </p>
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => handleBookClick('coach_bio')}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#4285E8] hover:bg-[#3170D1] text-white font-semibold text-sm transition-colors cursor-pointer"
                  >
                    <span>Meet With Teddy — Free Intro</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <a
                    href={BRAND_INFO.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white border border-slate-200 hover:bg-[#F4F6F8] text-sm font-semibold text-[#202B3C] transition-colors"
                  >
                    <Instagram className="w-4 h-4 text-[#4285E8]" aria-hidden="true" />
                    <span>{BRAND_INFO.instagramHandle}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. FITNESS COACHING PROGRAMS */}
        <ProgramsSection onSelectProgram={handleSelectProgram} />

        {/* 6. HOW THE FITNESS PROCESS WORKS */}
        <section id="process" className="py-20 sm:py-28 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <p className="text-sm font-semibold text-[#4285E8] tracking-wide mb-3">
                How Coaching Works
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#202B3C] headline-balance">
                A Clear 6-Step Path From First Conversation to Lasting Results.
              </h2>
              <p className="mt-4 text-base text-[#202B3C]/75">
                Every stage removes guesswork so you know what to focus on today and how your plan
                evolves over time.
              </p>
            </div>

            <div className="relative grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {PROCESS_STEPS.map((stepItem) => (
                <div
                  key={stepItem.number}
                  className="relative p-6 sm:p-7 rounded-3xl bg-[#F4F6F8]/80 border border-slate-200/80 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-5">
                      <div className="w-11 h-11 rounded-2xl bg-white border border-slate-200/80 flex items-center justify-center shadow-xs">
                        <ProcessStepIcon name={stepItem.iconName} />
                      </div>
                      <span className="font-display text-sm font-bold text-[#4285E8] tabular-nums">
                        STEP {stepItem.number}
                      </span>
                    </div>

                    <h3 className="font-display text-lg font-bold text-[#202B3C]">
                      {stepItem.title}
                    </h3>
                    <p className="mt-2 text-sm sm:text-base text-[#202B3C]/75 leading-relaxed">
                      {stepItem.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7. NUTRITION AND LIFESTYLE SECTION */}
        <section className="py-20 sm:py-28 bg-[#FAFAF5] border-y border-slate-200/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-sm font-semibold text-[#4285E8] tracking-wide mb-3">
                  Nutrition &amp; Daily Habits
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#202B3C] headline-balance">
                  Fitness Is More Than Just Exercise.
                </h2>
                <p className="mt-4 text-base sm:text-lg text-[#202B3C]/75 leading-relaxed">
                  Training and nutrition work together. Instead of extreme diets or unrealistic
                  short-term rules, you get practical, individualized lifestyle guidance designed to
                  fit your household and schedule.
                </p>

                <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {NUTRITION_PILLARS.map((pillar) => (
                    <div
                      key={pillar.title}
                      className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80"
                    >
                      <div className="flex items-start gap-2.5">
                        <Check
                          className="w-4 h-4 text-[#4285E8] mt-1 shrink-0"
                          aria-hidden="true"
                        />
                        <div>
                          <h3 className="font-display font-bold text-sm sm:text-base text-[#202B3C]">
                            {pillar.title}
                          </h3>
                          <p className="mt-1 text-xs sm:text-sm text-[#202B3C]/70 leading-relaxed">
                            {pillar.detail}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-6 flex">
                <div className="w-full rounded-3xl overflow-hidden border border-slate-200/80 bg-white shadow-[0_14px_40px_rgb(32,43,60,0.06)]">
                  <SafeImage
                    src={STUDIO_IMAGES.nutrition}
                    alt="Balanced whole-food meal prep bowls with lean protein, vegetables, avocado, and water"
                    fallbackTitle="Practical Nutrition Guidance"
                    className="w-full h-80 lg:h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 8. CLIENT TRANSFORMATIONS & VERIFIED MILESTONES */}
        <section id="transformations" className="py-20 sm:py-28 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
              <div className="max-w-2xl">
                <p className="text-sm font-semibold text-[#4285E8] tracking-wide mb-3">
                  Real Progress &amp; Milestones
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#202B3C] headline-balance">
                  Built on Long-Term Consistency, Not Overnight Gimmicks.
                </h2>
                <p className="mt-3 text-base text-[#202B3C]/75 leading-relaxed">
                  We publish client before-and-after photography only when directly supplied and
                  approved by the member. Below are Teddy&apos;s verified studio milestones and core
                  client progress areas.
                </p>
              </div>
              <a
                href={BRAND_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#F4F6F8] hover:bg-[#EAF4FF] text-sm font-semibold text-[#202B3C] transition-colors self-start whitespace-nowrap"
              >
                <Instagram className="w-4 h-4 text-[#4285E8]" aria-hidden="true" />
                <span>See Community Updates on Instagram</span>
              </a>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {APPROVED_TRANSFORMATIONS.map((item) => (
                <article
                  key={item.id}
                  className="rounded-3xl bg-[#FAFAF5] border border-slate-200/90 p-7 flex flex-col justify-between"
                >
                  <div>
                    {item.approvedImage && (
                      <div className="mb-5 rounded-2xl overflow-hidden aspect-[4/3] bg-[#F4F6F8]">
                        <SafeImage
                          src={item.approvedImage}
                          alt={item.approvedAlt || item.title}
                          fallbackTitle={item.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <p className="text-xs font-medium text-[#4285E8] mb-2">{item.program}</p>
                    <h3 className="font-display text-xl font-bold text-[#202B3C]">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-sm sm:text-base text-[#202B3C]/75 leading-relaxed">
                      {item.story}
                    </p>
                  </div>

                  <div className="mt-6 pt-5 border-t border-slate-200/80 text-xs font-semibold text-[#202B3C]/70">
                    {item.milestone}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 9. WHY CHOOSE TEDDY'S TOTAL BODY */}
        <section className="py-20 sm:py-24 bg-[#F4F6F8]/70 border-t border-slate-200/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <p className="text-sm font-semibold text-[#4285E8] tracking-wide mb-3">
                Why Choose Teddy&apos;s Total Body
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#202B3C] headline-balance">
                Six Pillars That Keep Members Showing Up Year After Year.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {WHY_CHOOSE_BENEFITS.map((benefit, index) => {
                const icons = [
                  Dumbbell,
                  Compass,
                  Utensils,
                  ShieldCheck,
                  Users,
                  HeartHandshake,
                ];
                const Icon = icons[index % icons.length];
                return (
                  <div
                    key={benefit.title}
                    className="p-7 rounded-3xl bg-white border border-slate-200/90 shadow-[0_8px_24px_rgb(32,43,60,0.03)]"
                  >
                    <div className="w-11 h-11 rounded-2xl bg-[#EAF4FF] flex items-center justify-center mb-5">
                      <Icon className="w-5 h-5 text-[#4285E8]" aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#202B3C]">
                      {benefit.title}
                    </h3>
                    <p className="mt-2 text-sm sm:text-base text-[#202B3C]/75 leading-relaxed">
                      {benefit.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 10. TESTIMONIALS CAROUSEL */}
        <TestimonialsCarousel onBookClick={() => handleBookClick('testimonials')} />

        {/* 11 & 12. FREE FITNESS CONSULTATION + BOOKING SYSTEM */}
        <ConsultationForm
          preselectedPreference={selectedPreference}
          preselectedProgramLabel={selectedProgramLabel}
          integrationStatus={integrationStatus}
        />

        {/* 14. FAQ SECTION */}
        <FaqSection />

        {/* 15. FINAL CTA SECTION */}
        <section className="py-20 sm:py-24 bg-[#EAF4FF]/65 border-t border-slate-200/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-[0_18px_50px_rgb(32,43,60,0.06)] grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-7 p-8 sm:p-12 lg:p-14 flex flex-col justify-center">
                <p className="text-sm font-semibold text-[#4285E8] tracking-wide mb-3">
                  Take the First Step
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#202B3C] headline-balance">
                  Your Fitness Journey Starts With One Step.
                </h2>
                <p className="mt-4 text-base sm:text-lg text-[#202B3C]/75 leading-relaxed max-w-xl">
                  Let&apos;s find the right coaching approach to help you move toward your fitness
                  goals—at your pace, with full support.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => handleBookClick('final_cta')}
                    className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl bg-[#4285E8] hover:bg-[#3170D1] text-white font-semibold text-sm sm:text-base transition-colors cursor-pointer shadow-xs"
                  >
                    <span>GET STARTED TODAY</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <a
                    href={BRAND_INFO.phoneHref}
                    className="inline-flex items-center gap-2 px-5 py-4 rounded-xl bg-[#FAFAF5] border border-slate-200 hover:bg-[#F4F6F8] text-sm font-semibold text-[#202B3C] transition-colors"
                  >
                    <Phone className="w-4 h-4 text-[#4285E8]" aria-hidden="true" />
                    <span className="tabular-nums">{BRAND_INFO.phoneDisplay}</span>
                  </a>
                </div>
                <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-[#202B3C]/70">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#4285E8]" aria-hidden="true" />
                    <span>{BRAND_INFO.address}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-[#4285E8]" aria-hidden="true" />
                    <span>Mon–Fri 5:00 AM–9:00 PM · Sat 5:00 AM–12:00 PM</span>
                  </span>
                </div>
              </div>

              <div className="lg:col-span-5 flex bg-[#FAFAF5]">
                <SafeImage
                  src={STUDIO_IMAGES.coachPortrait}
                  alt="Teddy Anderson and a studio member smiling at Teddy's Total Body"
                  fallbackTitle="Teddy's Total Body"
                  className="w-full h-80 lg:h-full object-cover object-top"
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 16. FOOTER */}
      <footer className="bg-[#FAFAF5] border-t border-slate-200/80 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-slate-200/80">
            <div className="md:col-span-5">
              <p className="font-display text-xl font-bold text-[#202B3C]">
                {BRAND_INFO.name}
              </p>
              <p className="mt-3 text-sm text-[#202B3C]/75 leading-relaxed max-w-sm">
                Personalized fitness coaching, small group training, couples sessions, and online
                coaching led by {BRAND_INFO.coachName} since {BRAND_INFO.coachingSince}.
              </p>
              <div className="mt-4 flex items-center gap-2 text-xs font-medium text-[#202B3C]/65">
                <Award className="w-4 h-4 text-[#4285E8] shrink-0" aria-hidden="true" />
                <span>{BRAND_INFO.recognition}</span>
              </div>
            </div>

            <div className="md:col-span-4 space-y-3 text-sm text-[#202B3C]/80">
              <p className="font-display font-bold text-[#202B3C]">Studio &amp; Hours</p>
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#4285E8] mt-0.5 shrink-0" aria-hidden="true" />
                <span>{BRAND_INFO.address}</span>
              </p>
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#4285E8] mt-0.5 shrink-0" aria-hidden="true" />
                <dl className="space-y-1 text-xs sm:text-sm w-full max-w-xs">
                  {BRAND_INFO.studioHours.map((row) => (
                    <div key={row.days} className="flex items-center justify-between gap-4">
                      <dt className="text-[#202B3C]/70">{row.days}</dt>
                      <dd className="font-medium text-[#202B3C] tabular-nums">{row.hours}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <p className="flex items-center gap-2.5 pt-1">
                <Phone className="w-4 h-4 text-[#4285E8] shrink-0" aria-hidden="true" />
                <a href={BRAND_INFO.phoneHref} className="hover:underline tabular-nums">
                  {BRAND_INFO.phoneDisplay}
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <Instagram className="w-4 h-4 text-[#4285E8] shrink-0" aria-hidden="true" />
                <a
                  href={BRAND_INFO.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline"
                >
                  {BRAND_INFO.instagramHandle}
                </a>
              </p>
            </div>

            <div className="md:col-span-3 space-y-2.5 text-sm">
              <p className="font-display font-bold text-[#202B3C] mb-3">Navigation &amp; Legal</p>
              <ul className="space-y-2 text-[#202B3C]/75">
                <li>
                  <a href="#programs" className="hover:text-[#202B3C]">
                    Coaching Programs
                  </a>
                </li>
                <li>
                  <a href="#testimonials" className="hover:text-[#202B3C]">
                    Google Reviews
                  </a>
                </li>
                <li>
                  <a href="#consultation" className="hover:text-[#202B3C]">
                    Book Free Consultation
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveModal('privacy')}
                    className="hover:text-[#202B3C] cursor-pointer"
                  >
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveModal('terms')}
                    className="hover:text-[#202B3C] cursor-pointer"
                  >
                    Terms &amp; Conditions
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveModal('integrations')}
                    className="text-[#4285E8] hover:underline cursor-pointer"
                  >
                    Coach CRM &amp; Email Setup
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#202B3C]/60">
            <p>
              &copy; {new Date().getFullYear()} {BRAND_INFO.name}. All rights reserved.
            </p>
            <p>
              <a
                href={BRAND_INFO.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#202B3C]"
              >
                teddystotalbody.com
              </a>{' '}
              · San Leandro, CA
            </p>
          </div>
        </div>
      </footer>

      {/* Desktop Floating WhatsApp Contact Button (using verified business number +1 510-390-7395) */}
      <a
        href={BRAND_INFO.whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Message Teddy's Total Body on WhatsApp"
        className="hidden sm:inline-flex fixed bottom-6 right-6 z-30 items-center gap-2.5 px-4 py-3 rounded-full bg-white border border-slate-200 shadow-[0_12px_32px_rgb(32,43,60,0.14)] hover:bg-[#EAF4FF] text-sm font-semibold text-[#202B3C] transition-colors"
      >
        <MessageCircle className="w-5 h-5 text-[#4285E8]" aria-hidden="true" />
        <span>Message Coach</span>
      </a>

      {/* Compact Sticky Mobile CTA (strictly <= 15% of mobile viewport height) */}
      <div className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 px-3 py-2 flex items-center gap-2">
        <button
          type="button"
          onClick={() => handleBookClick('mobile_sticky')}
          className="flex-1 py-2.5 px-4 rounded-xl bg-[#4285E8] text-white text-sm font-semibold whitespace-nowrap cursor-pointer"
        >
          Book Free Consultation
        </button>
        <a
          href={BRAND_INFO.whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Message Teddy's Total Body on WhatsApp"
          className="w-11 h-10 rounded-xl border border-slate-200 bg-[#FAFAF5] flex items-center justify-center text-[#4285E8] shrink-0"
        >
          <MessageCircle className="w-5 h-5" aria-hidden="true" />
        </a>
      </div>

      <LegalAndSetupModals
        activeModal={activeModal}
        onClose={() => setActiveModal(null)}
        integrationStatus={integrationStatus}
      />
    </div>
  );
}
