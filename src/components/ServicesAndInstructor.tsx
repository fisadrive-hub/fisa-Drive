import React from 'react';
import {
  ArrowRight,
  Award,
  Car,
  Clock,
  Gauge,
  ShieldCheck,
  Star,
  Zap,
} from 'lucide-react';
import {
  FISA_IMAGES,
  INSTRUCTOR_CREDENTIALS,
  SERVICES,
} from '../data/fisadriveData';
import { ResilientImage } from './ResilientImage';

interface ServicesAndInstructorProps {
  onSelectService: (serviceLabel: string) => void;
}

const SERVICE_ICONS = [Car, Gauge, Zap, ShieldCheck];
const CREDENTIAL_ICONS = [Award, ShieldCheck, Clock, Star];

export const ServicesAndInstructor: React.FC<ServicesAndInstructorProps> = ({
  onSelectService,
}) => {
  return (
    <>
      {/* Services Section */}
      <section id="services" className="py-20 lg:py-28 bg-background">
        <div className="container-fisa">
          <div className="max-w-2xl mb-14">
            <p className="text-amber-dark font-semibold text-sm tracking-wide mb-2">
              01. Driving Tuition
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-charcoal mb-4 leading-tight"
              style={{ textWrap: 'balance' }}
            >
              Choose Your <span className="text-amber-dark">Driving Course</span>
            </h2>
            <p className="text-muted-foreground text-lg leading-relaxed">
              Structured one-to-one lessons across Sheffield and Rotherham tailored to your pace,
              experience level, and schedule.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {SERVICES.map((service, index) => {
              const Icon = SERVICE_ICONS[index % SERVICE_ICONS.length];
              return (
                <button
                  key={service.id}
                  type="button"
                  onClick={() => onSelectService(service.shortLabel)}
                  className="group text-left bg-surface border border-border rounded-sm p-6 flex flex-col justify-between hover:border-charcoal/40 hover:-translate-y-0.5 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber"
                >
                  <div>
                    <div className="w-12 h-12 rounded-sm bg-charcoal text-amber flex items-center justify-center mb-5">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="font-display text-xl font-semibold text-charcoal mb-2.5">
                      {service.title}
                    </h3>
                    <p className="text-muted-foreground text-[15px] leading-relaxed mb-6">
                      {service.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-border flex items-center justify-between gap-3">
                    <span className="font-display font-bold text-lg text-charcoal tabular-nums">
                      {service.price}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-charcoal group-hover:text-amber-dark transition-colors whitespace-nowrap shrink-0">
                      <span>Book</span>
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Instructor Kaz Section */}
      <section id="instructor" className="py-20 lg:py-28 bg-surface border-y border-border">
        <div className="container-fisa">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-14 items-stretch">
            {/* Portrait Column */}
            <div className="lg:col-span-5 flex flex-col">
              <div className="relative overflow-hidden rounded-sm border border-border flex-1 min-h-[360px]">
                <ResilientImage
                  src={FISA_IMAGES.kazPortrait}
                  alt="Kaz, lead DVSA approved driving instructor at FisaDrive in Sheffield"
                  className="w-full h-full object-cover object-top"
                  fallbackLabel="Kaz · Lead Instructor"
                />
                <div className="absolute bottom-4 left-4 right-4 bg-charcoal/95 text-white p-4 rounded-sm border border-white/10 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-display font-bold text-lg text-white leading-tight">
                      Kaz · Lead Instructor
                    </p>
                    <p className="text-white/75 text-xs mt-0.5">
                      Sheffield &amp; Rotherham · DVSA ADI
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-display font-bold text-2xl text-amber tabular-nums leading-none">
                      15+ Yrs
                    </p>
                    <p className="text-white/70 text-xs mt-1">Experience</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Bio + Credentials Column */}
            <div className="lg:col-span-7 flex flex-col justify-between">
              <div>
                <p className="text-amber-dark font-semibold text-sm tracking-wide mb-2">
                  02. Meet Your Instructor
                </p>
                <h2
                  className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-charcoal mb-5 leading-tight"
                  style={{ textWrap: 'balance' }}
                >
                  Learn with <span className="text-amber-dark">Kaz</span>
                </h2>
                <p className="text-muted-foreground text-lg leading-relaxed mb-8 max-w-2xl">
                  With over 15 years of experience teaching across Sheffield and Rotherham, Kaz has
                  helped more than 1,000 learners earn their full UK driving licence. His calm,
                  structured approach makes every lesson productive—especially for nervous
                  beginners.
                </p>

                <div className="grid sm:grid-cols-2 gap-4 mb-8">
                  {INSTRUCTOR_CREDENTIALS.map((cred, idx) => {
                    const Icon = CREDENTIAL_ICONS[idx % CREDENTIAL_ICONS.length];
                    return (
                      <div
                        key={cred.title}
                        className="flex items-start gap-3.5 p-4 bg-background border border-border rounded-sm"
                      >
                        <div className="w-10 h-10 rounded-sm bg-amber/15 text-charcoal flex items-center justify-center shrink-0">
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-display font-semibold text-charcoal text-base">
                            {cred.title}
                          </h3>
                          <p className="text-sm text-muted-foreground mt-0.5">{cred.detail}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Instructor Philosophy Quote — clean hairline border, zero border-l-4 */}
              <div className="bg-charcoal text-white p-6 sm:p-8 rounded-sm border border-charcoal-light">
                <p className="text-xs font-semibold text-amber uppercase tracking-wider mb-3">
                  Instructor Philosophy
                </p>
                <blockquote className="text-white/95 text-lg sm:text-xl leading-relaxed mb-4">
                  “My goal isn’t just to help you pass your test, but to make you a safe, confident
                  driver for life. Every learner is different, and I adapt every lesson to suit how
                  you learn best.”
                </blockquote>
                <p className="text-sm text-white/70 font-medium">
                  Kaz — Lead Instructor, FisaDrive
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
