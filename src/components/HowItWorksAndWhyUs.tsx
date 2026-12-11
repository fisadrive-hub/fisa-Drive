import React from 'react';
import { Award, Car, Clock, HeartHandshake, MapPin, ShieldCheck } from 'lucide-react';
import {
  FIRST_LESSON_STEPS,
  FISA_IMAGES,
  HOW_IT_WORKS_STEPS,
  WHY_CHOOSE_FEATURES,
} from '../data/fisadriveData';
import { ResilientImage } from './ResilientImage';

const FEATURE_ICONS = [ShieldCheck, Clock, Car, Award, MapPin, HeartHandshake];

export const HowItWorksAndWhyUs: React.FC = () => {
  return (
    <>
      {/* How It Works Section (Dark Charcoal Canvas) */}
      <section id="how-it-works" className="py-20 lg:py-28 bg-charcoal text-white">
        <div className="container-fisa">
          <div className="max-w-2xl mb-14">
            <p className="text-amber font-semibold text-sm tracking-wide mb-2">
              03. Your Path to Passing
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4 leading-tight"
              style={{ textWrap: 'balance' }}
            >
              From First Lesson to <span className="text-amber">Full Licence</span>
            </h2>
            <p className="text-white/75 text-lg leading-relaxed">
              Four clear steps from your initial call to passing your practical driving test.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            {HOW_IT_WORKS_STEPS.map((step) => (
              <div
                key={step.num}
                className="bg-charcoal-light border border-white/10 rounded-sm p-6 flex flex-col"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="font-display text-amber text-2xl font-bold tabular-nums">
                    {step.num}.
                  </span>
                </div>

                {step.img && (
                  <div className="mb-4 overflow-hidden rounded-sm aspect-square border border-white/10">
                    <ResilientImage
                      src={step.img}
                      alt={step.imgAlt}
                      className="w-full h-full object-cover object-[50%_24%]"
                    />
                  </div>
                )}

                <h3 className="font-display text-xl font-semibold text-white mb-2.5">
                  {step.title}
                </h3>
                <p className="text-white/75 text-[15px] leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>

          {/* First Lesson Guide */}
          <div className="bg-charcoal-light border border-white/10 rounded-sm p-8 lg:p-10">
            <div className="mb-8 max-w-2xl">
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-white mb-2">
                Your First Lesson Guide
              </h3>
              <p className="text-white/75 text-base">
                Feeling nervous before getting behind the wheel? Here is exactly what we cover in
                your first hour.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {FIRST_LESSON_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="border-t border-white/15 pt-5"
                >
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-sm bg-amber text-charcoal font-display font-bold text-base tabular-nums mb-3">
                    {item.step}
                  </span>
                  <h4 className="font-display font-semibold text-lg text-white mb-1.5">
                    {item.title}
                  </h4>
                  <p className="text-white/70 text-sm leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Why Learn with FisaDrive Section */}
      <section className="py-20 lg:py-28 bg-background border-b border-border">
        <div className="container-fisa">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-14 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-amber-dark font-semibold text-sm tracking-wide mb-2">
                04. Why Choose FisaDrive
              </p>
              <h2
                className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-charcoal mb-8 leading-tight"
                style={{ textWrap: 'balance' }}
              >
                Why Learn with <span className="text-amber-dark">FisaDrive</span>
              </h2>

              <div className="grid sm:grid-cols-2 gap-6">
                {WHY_CHOOSE_FEATURES.map((feat, idx) => {
                  const Icon = FEATURE_ICONS[idx % FEATURE_ICONS.length];
                  return (
                    <div key={feat.title} className="flex items-start gap-3.5">
                      <div className="w-10 h-10 rounded-sm bg-charcoal text-amber flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-display font-semibold text-charcoal text-base mb-1">
                          {feat.title}
                        </h3>
                        <p className="text-muted-foreground text-sm leading-relaxed">
                          {feat.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col">
              <div className="relative overflow-hidden rounded-sm border border-border flex-1 min-h-[340px]">
                <ResilientImage
                  src={FISA_IMAGES.carDashboard}
                  alt="Modern right-hand drive dual-control training car dashboard on a leafy Sheffield street"
                  className="w-full h-full object-cover object-center"
                  fallbackLabel="Modern Dual-Control Training Fleet"
                />
                <div className="absolute bottom-4 left-4 bg-charcoal text-white px-5 py-3.5 rounded-sm border border-white/10">
                  <p className="font-display text-2xl font-bold text-amber tabular-nums leading-none">
                    98%
                  </p>
                  <p className="text-xs font-semibold uppercase tracking-wider text-white/85 mt-1">
                    First-Time Pass Rate
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
