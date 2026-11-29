import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, Quote, Star } from 'lucide-react';
import { BRAND_INFO, VERIFIED_REVIEW_INSIGHTS } from '../data/landingData.ts';
import type { LiveGoogleReview } from '../types.ts';

interface TestimonialsCarouselProps {
  onBookClick: () => void;
}

export function TestimonialsCarousel({ onBookClick }: TestimonialsCarouselProps) {
  const [liveReviews, setLiveReviews] = useState<LiveGoogleReview[]>([]);
  const [liveRating, setLiveRating] = useState<number | null>(null);
  const [liveCount, setLiveCount] = useState<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    fetch('/api/google-reviews')
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            live?: boolean;
            rating?: number;
            userRatingCount?: number | null;
            reviews?: LiveGoogleReview[];
          } | null
        ) => {
          if (data?.live && Array.isArray(data.reviews) && data.reviews.length > 0) {
            setLiveReviews(data.reviews);
            if (typeof data.rating === 'number') setLiveRating(data.rating);
            if (typeof data.userRatingCount === 'number') setLiveCount(data.userRatingCount);
          }
        }
      )
      .catch(() => {});
  }, []);

  const hasLiveGoogleReviews = liveReviews.length > 0;
  const total = hasLiveGoogleReviews
    ? liveReviews.length
    : VERIFIED_REVIEW_INSIGHTS.length;

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + total) % total);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % total);

  const safeIndex = activeIndex % total;
  const currentLive = hasLiveGoogleReviews ? liveReviews[safeIndex] : null;
  const currentInsight = !hasLiveGoogleReviews
    ? VERIFIED_REVIEW_INSIGHTS[safeIndex]
    : null;

  return (
    <section
      id="testimonials"
      className="py-20 sm:py-28 bg-[#EAF4FF]/55 border-y border-slate-200/70"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5 text-sm font-semibold text-[#4285E8] mb-3">
              <span>Google Reviews</span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="inline-flex items-center gap-1 text-[#202B3C]">
                {[0, 1, 2, 3, 4].map((idx) => (
                  <Star
                    key={idx}
                    className="w-4 h-4 fill-[#F59E0B] text-[#F59E0B]"
                    aria-hidden="true"
                  />
                ))}
                <span className="ml-1 tabular-nums">
                  {liveRating ? liveRating.toFixed(1) : '5.0'}
                </span>
                <span className="text-[#202B3C]/65 font-normal">
                  {liveCount
                    ? `(${liveCount} Google Reviews)`
                    : 'on Google & Yelp (290+ Combined Reviews)'}
                </span>
              </span>
            </div>

            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#202B3C] headline-balance">
              Reviews From Google &amp; Our San Leandro Community.
            </h2>
            <p className="mt-3 text-base text-[#202B3C]/75 leading-relaxed">
              {hasLiveGoogleReviews
                ? 'Verified public reviews streamed directly from Google.'
                : 'Verified themes from Teddy’s Total Body’s 5.0-star public Google & Yelp profile—plus direct links to read every review on Google.'}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous Google review"
              className="w-11 h-11 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-[#202B3C] hover:bg-[#F4F6F8] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next Google review"
              className="w-11 h-11 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-[#202B3C] hover:bg-[#F4F6F8] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main Interactive Google Review Carousel Card */}
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Google reviews"
          className="bg-white rounded-3xl border border-slate-200/90 p-7 sm:p-11 shadow-[0_12px_40px_rgb(32,43,60,0.05)]"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-3xl">
              <div className="flex items-center gap-3 text-xs sm:text-sm font-medium text-[#4285E8] mb-5">
                <Quote className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>
                  {currentLive
                    ? `Google Review · ${currentLive.relativeTime}`
                    : currentInsight?.theme}
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="text-[#202B3C]/60 tabular-nums">
                  {safeIndex + 1} / {total}
                </span>
              </div>

              <blockquote className="font-display text-xl sm:text-2xl font-semibold text-[#202B3C] leading-snug">
                &ldquo;{currentLive ? currentLive.text : currentInsight?.quote}&rdquo;
              </blockquote>

              <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#202B3C]/70">
                <span className="font-semibold text-[#202B3C]">
                  {currentLive ? currentLive.author : currentInsight?.attribution}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {currentLive ? 'Posted on Google' : currentInsight?.sourceLabel}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-3 shrink-0 lg:w-64 pt-6 lg:pt-0 border-t lg:border-t-0 lg:border-l border-slate-100 lg:pl-8">
              <a
                href={BRAND_INFO.googleReviewsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-between gap-2 px-4 py-3 rounded-xl bg-[#EAF4FF] hover:bg-[#4285E8] text-[#202B3C] hover:text-white text-sm font-semibold transition-colors"
              >
                <span>Read Reviews on Google</span>
                <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
              <a
                href={BRAND_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-between gap-2 px-4 py-3 rounded-xl bg-[#F4F6F8] hover:bg-[#EAF4FF] text-sm font-semibold text-[#202B3C] transition-colors"
              >
                <span>Follow {BRAND_INFO.instagramHandle}</span>
                <ExternalLink className="w-4 h-4 text-[#4285E8] shrink-0" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={onBookClick}
                className="inline-flex items-center justify-center px-4 py-3 rounded-xl bg-[#4285E8] hover:bg-[#3170D1] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Book Your Free Intro
              </button>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              {Array.from({ length: total }).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`View Google review ${idx + 1}`}
                  aria-current={idx === safeIndex ? 'true' : undefined}
                  onClick={() => setActiveIndex(idx)}
                  className={`h-2.5 rounded-full transition-all cursor-pointer ${
                    idx === safeIndex ? 'w-8 bg-[#4285E8]' : 'w-2.5 bg-slate-200 hover:bg-slate-300'
                  }`}
                />
              ))}
            </div>
            <p className="text-xs text-[#202B3C]/60 hidden sm:block">
              2089 E 14th St Ste. B · San Leandro, CA
            </p>
          </div>
        </div>

        {/* All Verified Google Review Highlights Grid */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {(hasLiveGoogleReviews ? liveReviews.slice(0, 4) : VERIFIED_REVIEW_INSIGHTS).map(
            (item, idx) => {
              const isLive = 'author' in item;
              const isSelected = idx === safeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`text-left p-5 rounded-2xl border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-white border-[#4285E8] shadow-xs'
                      : 'bg-white/80 border-slate-200/80 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center gap-1 mb-2">
                    {[0, 1, 2, 3, 4].map((s) => (
                      <Star
                        key={s}
                        className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <p className="font-display font-bold text-sm text-[#202B3C]">
                    {isLive ? item.author : item.theme}
                  </p>
                  <p className="mt-1.5 text-xs text-[#202B3C]/70 line-clamp-3 leading-relaxed">
                    {isLive ? item.text : item.quote}
                  </p>
                </button>
              );
            }
          )}
        </div>
      </div>
    </section>
  );
}
