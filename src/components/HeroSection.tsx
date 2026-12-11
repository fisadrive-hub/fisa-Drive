import React from 'react';
import { ArrowRight } from 'lucide-react';
import { FISA_IMAGES, HERO_METRICS } from '../data/fisadriveData';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  onStartLessons: () => void;
  onExploreCourses: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onStartLessons,
  onExploreCourses,
}) => {
  return (
    <section
      id="home"
      className="relative bg-charcoal text-white overflow-hidden pt-24 lg:pt-28"
    >
      {/* Full-bleed Hero Carrier */}
      <div className="relative min-h-[620px] lg:min-h-[680px] flex items-center">
        <div className="absolute inset-0">
          <ResilientImage
            src={FISA_IMAGES.heroRoad}
            alt="Dual-control training hatchback driving along a scenic Peak District road near Sheffield at sunset"
            className="w-full h-full object-cover object-center"
            fallbackLabel="FisaDrive Sheffield & Rotherham"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-charcoal via-charcoal/85 to-charcoal/35"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-charcoal via-transparent to-charcoal/40"
            aria-hidden="true"
          />
        </div>

        <div className="container-fisa relative z-10 py-16 lg:py-24">
          <div className="max-w-2xl">
            <p className="text-amber font-semibold text-sm tracking-wide mb-4">
              DVSA Approved Driving School · Sheffield &amp; Rotherham
            </p>

            <h1
              className="font-display font-bold text-white leading-[1.08] tracking-tight mb-6"
              style={{
                fontSize: 'clamp(2.5rem, 5vw, 4.25rem)',
                textWrap: 'balance',
              }}
            >
              Your Journey to <span className="text-amber">Confident Driving</span> Starts Here
            </h1>

            <p className="text-white/85 text-lg lg:text-xl leading-relaxed mb-9 max-w-xl">
              Professional manual, automatic, and intensive driving tuition with lead instructor
              Kaz. Pass your test with confidence and build safe driving habits for life.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onStartLessons}
                className="inline-flex items-center justify-center gap-2 bg-amber hover:bg-amber-dark text-charcoal font-display font-semibold uppercase tracking-wider text-sm sm:text-base px-8 h-13 rounded-sm transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber focus-visible:ring-offset-2 focus-visible:ring-offset-charcoal"
              >
                <span>Start Your Lessons</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>

              <button
                type="button"
                onClick={onExploreCourses}
                className="inline-flex items-center justify-center border border-white/30 hover:border-amber text-white hover:text-amber font-display font-semibold uppercase tracking-wider text-sm sm:text-base px-7 h-13 rounded-sm transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber"
              >
                View Courses &amp; Rates
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 4-Column Proof Strip directly below Hero */}
      <div className="relative z-10 border-t border-white/10 bg-charcoal-light/95">
        <div className="container-fisa py-7">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {HERO_METRICS.map((metric) => (
              <div
                key={metric.label}
                className="border-r last:border-r-0 border-white/10 pr-4"
              >
                <p className="font-display font-bold text-2xl sm:text-3xl text-amber tabular-nums leading-none">
                  {metric.value}
                </p>
                <p className="text-white/75 text-sm mt-1.5">{metric.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
