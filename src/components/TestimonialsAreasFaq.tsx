import React, { useEffect, useMemo, useState } from 'react';
import {
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MapPin,
  MessageCircle,
  Star,
  X,
} from 'lucide-react';
import {
  COVERAGE_AREAS,
  FAQS,
  STUDENT_PASS_GALLERY,
  TESTIMONIALS,
} from '../data/fisadriveData';
import { useAuth } from '../context/AuthContext';
import { buildWhatsAppUrl } from '../lib/bookingsStore';
import { fetchStudentStories } from '../lib/studentStoriesStore';
import type { StudentStory } from '../types/booking';
import { ResilientImage } from './ResilientImage';

interface TestimonialsAreasFaqProps {
  onBookWithService: (serviceLabel: string) => void;
  onOpenStudentUploader?: () => void;
  storiesVersion?: number;
}

export const TestimonialsAreasFaq: React.FC<TestimonialsAreasFaqProps> = ({
  onBookWithService,
  onOpenStudentUploader,
  storiesVersion = 0,
}) => {
  const { isAdmin } = useAuth();
  const [transmission, setTransmission] = useState<'Manual' | 'Automatic'>('Manual');
  const [experience, setExperience] = useState<'complete' | 'some' | 'test-ready'>('complete');
  const [selectedCity, setSelectedCity] = useState<'All' | 'Sheffield' | 'Rotherham'>('All');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [uploadedStories, setUploadedStories] = useState<StudentStory[]>([]);
  const [activePhotoIndex, setActivePhotoIndex] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchStudentStories()
      .then((list) => {
        if (!cancelled) setUploadedStories(list);
      })
      .catch((err) => {
        console.error('Could not load student stories:', err);
      });
    return () => {
      cancelled = true;
    };
  }, [storiesVersion]);

  useEffect(() => {
    if (activePhotoIndex === null) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActivePhotoIndex(null);
      } else if (event.key === 'ArrowRight') {
        setActivePhotoIndex((prev) =>
          prev === null ? null : (prev + 1) % STUDENT_PASS_GALLERY.length
        );
      } else if (event.key === 'ArrowLeft') {
        setActivePhotoIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + STUDENT_PASS_GALLERY.length) % STUDENT_PASS_GALLERY.length
        );
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activePhotoIndex]);

  const estimate = useMemo(() => {
    const rate = transmission === 'Manual' ? 35 : 36;
    const hours = experience === 'complete' ? 35 : experience === 'some' ? 20 : 10;
    const discount = hours >= 20 ? 0.1 : hours >= 10 ? 0.05 : 0;
    const total = Math.round(hours * rate * (1 - discount));
    const recommendedService =
      hours >= 20
        ? 'Intensive Course'
        : transmission === 'Manual'
          ? 'Manual Lessons'
          : 'Automatic Lessons';
    return {
      hours,
      rate,
      discountPct: Math.round(discount * 100),
      total,
      recommendedService,
    };
  }, [transmission, experience]);

  const filteredAreas = useMemo(() => {
    if (selectedCity === 'All') return COVERAGE_AREAS;
    return COVERAGE_AREAS.filter((area) => area.name === selectedCity);
  }, [selectedCity]);

  return (
    <>
      {/* Student Testimonials & Uploaded Pass Photos (Dark Charcoal Canvas) */}
      <section id="testimonials" className="py-20 lg:py-28 bg-charcoal text-white">
        <div className="container-fisa">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
            <div className="max-w-2xl">
              <p className="text-amber font-semibold text-sm tracking-wide mb-2">
                06. Student Results
              </p>
              <h2
                className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight"
                style={{ textWrap: 'balance' }}
              >
                What Our <span className="text-amber">Students Say</span>
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {isAdmin && onOpenStudentUploader && (
                <button
                  type="button"
                  onClick={onOpenStudentUploader}
                  className="inline-flex items-center gap-2 bg-amber hover:bg-amber-dark text-charcoal font-display font-semibold uppercase tracking-wider text-xs px-4 py-3 rounded-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Camera className="w-4 h-4 shrink-0" />
                  <span>Add Student Photo &amp; Review</span>
                </button>
              )}

              <div className="flex items-center gap-3 border border-white/15 bg-charcoal-light px-5 py-3 rounded-sm shrink-0">
                <div className="flex items-center gap-1" aria-label="4.9 out of 5 stars">
                  {[0, 1, 2, 3, 4].map((star) => (
                    <Star key={star} className="w-4 h-4 fill-amber text-amber" />
                  ))}
                </div>
                <span className="text-sm text-white/90 tabular-nums">
                  <strong className="text-amber font-semibold">4.9/5</strong> · 500+ Google reviews
                </span>
              </div>
            </div>
          </div>

          {uploadedStories.length > 0 && (
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              {uploadedStories.map((story) => (
                <article
                  key={story.id}
                  className="bg-charcoal-light border border-amber/30 rounded-sm overflow-hidden flex flex-col justify-between"
                >
                  {story.photoUrl && (
                    <div className="aspect-[4/5] w-full overflow-hidden border-b border-white/10">
                      <ResilientImage
                        src={story.photoUrl}
                        alt={`${story.studentName} passing driving test with FisaDrive`}
                        className="w-full h-full object-cover object-[50%_20%]"
                      />
                    </div>
                  )}
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-1 mb-3" aria-label={`${story.rating} out of 5 stars`}>
                        {Array.from({ length: story.rating }).map((_, idx) => (
                          <Star key={idx} className="w-4 h-4 fill-amber text-amber" />
                        ))}
                      </div>
                      <p className="text-white/90 text-base leading-relaxed mb-5">
                        “{story.comment}”
                      </p>
                    </div>

                    <div className="pt-4 border-t border-white/10">
                      <p className="font-display font-semibold text-white text-lg">
                        {story.studentName}
                      </p>
                      <p className="text-xs text-white/65 mt-0.5">
                        {story.location} · {story.passResult}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((item) => (
              <article
                key={item.name}
                className="bg-charcoal-light border border-white/10 rounded-sm p-7 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1 mb-4" aria-hidden="true">
                    {[0, 1, 2, 3, 4].map((star) => (
                      <Star key={star} className="w-4 h-4 fill-amber text-amber" />
                    ))}
                  </div>
                  <p className="text-white/90 text-base leading-relaxed mb-6">“{item.text}”</p>
                </div>

                <div className="pt-4 border-t border-white/10">
                  <p className="font-display font-semibold text-white text-lg">{item.name}</p>
                  <p className="text-xs text-white/65 mt-0.5">
                    {item.location} · {item.result}
                  </p>
                </div>
              </article>
            ))}
          </div>

          {/* Real Student Test Pass Gallery */}
          <div className="mt-14 pt-12 border-t border-white/10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  Recent <span className="text-amber">Test Passes</span>
                </h3>
                <p className="text-white/75 text-base mt-1.5">
                  Real FisaDrive learners holding their DVSA pass certificates across Sheffield and Rotherham.
                </p>
              </div>
              <p className="text-xs text-white/65 uppercase tracking-wider shrink-0 tabular-nums">
                {STUDENT_PASS_GALLERY.length} Verified Pass Photos
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
              {STUDENT_PASS_GALLERY.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setActivePhotoIndex(idx)}
                  aria-label={`View larger pass photo ${idx + 1} of ${STUDENT_PASS_GALLERY.length}`}
                  className="group relative aspect-[3/4] overflow-hidden rounded-sm bg-charcoal-light border border-white/10 hover:border-amber/70 transition-colors text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber"
                >
                  <ResilientImage
                    src={photo.src}
                    alt={photo.alt}
                    className={`w-full h-full object-cover ${photo.objectPositionClass} group-hover:scale-[1.02] transition-transform duration-200`}
                    fallbackLabel="FisaDrive Student Pass"
                  />
                  <div
                    className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/85 via-black/40 to-transparent pointer-events-none"
                    aria-hidden="true"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-3 flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-white truncate">{photo.caption}</span>
                    <span className="text-white/70 shrink-0 hidden sm:inline">{photo.area}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {activePhotoIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Student driving test pass photograph"
          onClick={() => setActivePhotoIndex(null)}
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 sm:p-6"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="relative w-full max-w-md bg-charcoal border border-white/15 rounded-sm overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 text-sm text-white">
              <span className="font-display font-semibold tabular-nums">
                Pass Photo {activePhotoIndex + 1} of {STUDENT_PASS_GALLERY.length}
              </span>
              <button
                type="button"
                onClick={() => setActivePhotoIndex(null)}
                aria-label="Close photo preview"
                className="p-1.5 text-white/75 hover:text-amber transition-colors cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative aspect-[3/4] w-full overflow-hidden bg-black">
              <ResilientImage
                src={STUDENT_PASS_GALLERY[activePhotoIndex].src}
                alt={STUDENT_PASS_GALLERY[activePhotoIndex].alt}
                className={`w-full h-full object-cover ${STUDENT_PASS_GALLERY[activePhotoIndex].objectPositionClass}`}
              />
            </div>

            <div className="flex items-center justify-between px-4 py-3 border-t border-white/10 text-xs text-white/80">
              <span>
                {STUDENT_PASS_GALLERY[activePhotoIndex].caption} ·{' '}
                {STUDENT_PASS_GALLERY[activePhotoIndex].area}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setActivePhotoIndex(
                      (activePhotoIndex - 1 + STUDENT_PASS_GALLERY.length) %
                        STUDENT_PASS_GALLERY.length
                    )
                  }
                  aria-label="Previous pass photo"
                  className="p-2 border border-white/15 hover:border-amber text-white hover:text-amber rounded-sm transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActivePhotoIndex((activePhotoIndex + 1) % STUDENT_PASS_GALLERY.length)
                  }
                  aria-label="Next pass photo"
                  className="p-2 border border-white/15 hover:border-amber text-white hover:text-amber rounded-sm transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Lesson Plan Estimator */}
      <section className="py-16 lg:py-20 bg-surface border-b border-border">
        <div className="container-fisa">
          <div className="bg-background border border-border rounded-sm p-7 sm:p-10 grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div>
                <p className="text-amber-dark font-semibold text-sm tracking-wide mb-1.5">
                  Lesson Planner
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-charcoal">
                  Estimate Your Hours &amp; Tuition Budget
                </h2>
              </div>

              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-charcoal mb-2">
                    Transmission Type
                  </label>
                  <div className="grid grid-cols-2 gap-1 p-1 bg-muted rounded-sm border border-border">
                    {(['Manual', 'Automatic'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setTransmission(mode)}
                        className={`py-2 px-3 text-sm font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                          transmission === mode
                            ? 'bg-charcoal text-white'
                            : 'text-charcoal/75 hover:text-charcoal'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-charcoal mb-2">
                    Current Experience
                  </label>
                  <div className="grid grid-cols-3 gap-1 p-1 bg-muted rounded-sm border border-border">
                    {[
                      { id: 'complete', label: 'Beginner' },
                      { id: 'some', label: 'Some Hours' },
                      { id: 'test-ready', label: 'Test Prep' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setExperience(opt.id as 'complete' | 'some' | 'test-ready')
                        }
                        className={`py-2 px-2 text-xs sm:text-sm font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                          experience === opt.id
                            ? 'bg-charcoal text-white'
                            : 'text-charcoal/75 hover:text-charcoal'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 bg-charcoal text-white rounded-sm p-6 sm:p-7 flex flex-col justify-between gap-5">
              <div>
                <p className="text-xs uppercase tracking-wider text-white/65 mb-1">
                  Recommended Plan
                </p>
                <div className="flex items-baseline justify-between gap-4">
                  <p className="font-display text-3xl font-bold text-amber tabular-nums">
                    £{estimate.total}
                  </p>
                  <p className="text-sm text-white/80 tabular-nums">
                    {estimate.hours} hrs · £{estimate.rate}/hr
                    {estimate.discountPct > 0 ? ` (${estimate.discountPct}% off)` : ''}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onBookWithService(estimate.recommendedService)}
                className="w-full bg-amber hover:bg-amber-dark text-charcoal font-display font-semibold uppercase tracking-wider text-sm py-3 px-5 rounded-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                Book {estimate.recommendedService}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Areas We Cover */}
      <section id="areas" className="py-20 lg:py-28 bg-background">
        <div className="container-fisa">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-amber-dark font-semibold text-sm tracking-wide mb-2">
                07. Coverage
              </p>
              <h2
                className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-charcoal mb-3 leading-tight"
                style={{ textWrap: 'balance' }}
              >
                Areas We <span className="text-amber-dark">Cover</span>
              </h2>
              <p className="text-muted-foreground text-lg">
                Door-to-door driving lessons across Sheffield and Rotherham with local DVSA test
                centre route familiarity.
              </p>
            </div>

            {/* Interactive City Filter */}
            <div className="inline-flex items-center gap-1 p-1 bg-muted rounded-sm border border-border self-start shrink-0">
              {(['All', 'Sheffield', 'Rotherham'] as const).map((city) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => setSelectedCity(city)}
                  className={`px-4 py-2 text-sm font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                    selectedCity === city
                      ? 'bg-charcoal text-white'
                      : 'text-charcoal/75 hover:text-charcoal'
                  }`}
                >
                  {city}
                </button>
              ))}
            </div>
          </div>

          <div
            className={`grid gap-6 mb-10 ${
              filteredAreas.length === 1 ? 'md:grid-cols-1 max-w-2xl' : 'md:grid-cols-2'
            }`}
          >
            {filteredAreas.map((area) => (
              <div
                key={area.name}
                className="bg-surface border border-border rounded-sm p-8"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-sm bg-amber/15 text-charcoal flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-2xl font-bold text-charcoal">{area.name}</h3>
                    <p className="text-xs text-muted-foreground">{area.testCentres}</p>
                  </div>
                </div>

                <p className="text-muted-foreground text-[15px] leading-relaxed mb-5">
                  {area.description}
                </p>

                <p className="text-sm text-charcoal/85 leading-relaxed">
                  {area.suburbs.join(' · ')}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 bg-surface border border-border rounded-sm">
            <p className="text-charcoal text-base font-medium">
              Not sure if Kaz covers your postcode? Message us directly for same-day confirmation.
            </p>
            <a
              href={buildWhatsAppUrl(
                "Hi Kaz, I'd like to check driving lesson availability in my postcode."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-[#1D8A48] hover:bg-[#17723B] text-white font-display font-semibold uppercase tracking-wider text-sm px-6 h-11 rounded-sm transition-colors whitespace-nowrap shrink-0"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>Ask Kaz on WhatsApp</span>
            </a>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20 lg:py-28 bg-charcoal text-white">
        <div className="container-fisa">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-14">
            <div className="lg:col-span-5">
              <p className="text-amber font-semibold text-sm tracking-wide mb-2">08. FAQ</p>
              <h2
                className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4 leading-tight"
                style={{ textWrap: 'balance' }}
              >
                Frequently Asked <span className="text-amber">Questions</span>
              </h2>
              <p className="text-white/75 text-lg leading-relaxed">
                Straight answers about lesson scheduling, theory prep, payments, and test
                readiness.
              </p>
            </div>

            <div className="lg:col-span-7 space-y-3">
              {FAQS.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div
                    key={faq.q}
                    className={`bg-charcoal-light border rounded-sm transition-colors ${
                      isOpen ? 'border-amber/60' : 'border-white/10'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between gap-4 px-6 py-4 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber rounded-sm"
                    >
                      <span className="font-display font-medium text-base sm:text-lg text-white">
                        {faq.q}
                      </span>
                      <ChevronDown
                        className={`w-5 h-5 text-amber shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 pt-1 text-white/75 text-[15px] leading-relaxed border-t border-white/10">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
