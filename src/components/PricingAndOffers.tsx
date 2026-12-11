import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { FISA_IMAGES, PRICING_PLANS } from '../data/fisadriveData';
import { ResilientImage } from './ResilientImage';

interface PricingAndOffersProps {
  onSelectPlan: (serviceLabel: string) => void;
}

export const PricingAndOffers: React.FC<PricingAndOffersProps> = ({
  onSelectPlan,
}) => {
  const [transmission, setTransmission] = useState<'manual' | 'automatic'>('manual');

  return (
    <>
      {/* Pricing Plans */}
      <section id="pricing" className="py-20 lg:py-28 bg-surface border-b border-border">
        <div className="container-fisa">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <p className="text-amber-dark font-semibold text-sm tracking-wide mb-2">
                05. Transparent Pricing
              </p>
              <h2
                className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-charcoal mb-4 leading-tight"
                style={{ textWrap: 'balance' }}
              >
                Flexible <span className="text-amber-dark">Pricing Plans</span>
              </h2>
              <p className="text-muted-foreground text-lg leading-relaxed">
                Pay-as-you-go hourly tuition from{' '}
                <strong className="text-charcoal font-semibold tabular-nums">£35/hour</strong> for
                Manual and{' '}
                <strong className="text-charcoal font-semibold tabular-nums">£36/hour</strong> for
                Automatic — or save up to 10% with block packages.
              </p>
            </div>

            <div
              role="group"
              aria-label="Select transmission pricing"
              className="inline-flex items-center gap-1 p-1 bg-muted rounded-sm border border-border self-start shrink-0"
            >
              <button
                type="button"
                onClick={() => setTransmission('manual')}
                className={`px-4 py-2 text-sm font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                  transmission === 'manual'
                    ? 'bg-charcoal text-white'
                    : 'text-charcoal/80 hover:text-charcoal'
                }`}
              >
                Manual · From £35/hr
              </button>
              <button
                type="button"
                onClick={() => setTransmission('automatic')}
                className={`px-4 py-2 text-sm font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                  transmission === 'automatic'
                    ? 'bg-charcoal text-white'
                    : 'text-charcoal/80 hover:text-charcoal'
                }`}
              >
                Automatic · From £36/hr
              </button>
            </div>
          </div>

          {/* Standard Hourly Rate Strip */}
          <div className="grid sm:grid-cols-2 gap-4 mb-8">
            <div className="bg-background border border-border rounded-sm p-5 flex items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-lg font-bold text-charcoal">
                  Manual Hourly Lessons
                </h3>
                <p className="text-sm text-muted-foreground">
                  Pay-as-you-go dual-control manual tuition
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="font-display text-2xl font-bold text-charcoal tabular-nums">
                  From £35
                </p>
                <p className="text-xs text-muted-foreground">per hour</p>
              </div>
            </div>

            <div className="bg-background border border-border rounded-sm p-5 flex items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-lg font-bold text-charcoal">
                  Automatic Hourly Lessons
                </h3>
                <p className="text-sm text-muted-foreground">
                  Pay-as-you-go dual-control automatic tuition
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="font-display text-2xl font-bold text-charcoal tabular-nums">
                  From £36
                </p>
                <p className="text-xs text-muted-foreground">per hour</p>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {PRICING_PLANS.map((plan) => {
              const displayPrice = transmission === 'manual' ? plan.price : plan.autoPrice;
              const displayUnit = transmission === 'manual' ? plan.unit : plan.autoUnit;
              const targetService =
                plan.id === 'intensive'
                  ? 'Intensive Course'
                  : transmission === 'manual'
                    ? 'Manual Lessons'
                    : 'Automatic Lessons';

              return (
                <div
                  key={plan.id}
                  className={`rounded-sm p-7 flex flex-col justify-between transition-colors ${
                    plan.popular
                      ? 'bg-charcoal text-white border border-charcoal'
                      : 'bg-background text-charcoal border border-border'
                  }`}
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-2 mb-3">
                      <h3 className="font-display text-2xl font-bold">{plan.name}</h3>
                      {plan.popular && (
                        <span className="text-xs font-semibold uppercase tracking-wider text-amber">
                          Most Popular
                        </span>
                      )}
                    </div>

                    <p
                      className={`text-sm leading-relaxed mb-6 ${
                        plan.popular ? 'text-white/75' : 'text-muted-foreground'
                      }`}
                    >
                      {plan.description}
                    </p>

                    <div className="pb-6 mb-6 border-b border-current/15">
                      <div className="flex items-baseline gap-2">
                        <span className="font-display text-4xl font-bold tabular-nums">
                          £{displayPrice}
                        </span>
                        <span
                          className={`text-sm tabular-nums ${
                            plan.popular ? 'text-white/70' : 'text-muted-foreground'
                          }`}
                        >
                          / {displayUnit}
                        </span>
                      </div>
                    </div>

                    <ul className="space-y-3 mb-8">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5 text-sm">
                          <Check
                            className={`w-4 h-4 shrink-0 mt-0.5 ${
                              plan.popular ? 'text-amber' : 'text-amber-dark'
                            }`}
                          />
                          <span className={plan.popular ? 'text-white/90' : 'text-charcoal/85'}>
                            {feat}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectPlan(targetService)}
                    className={`w-full py-3 px-5 rounded-sm font-display font-semibold uppercase tracking-wider text-sm transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber ${
                      plan.popular
                        ? 'bg-amber hover:bg-amber-dark text-charcoal'
                        : 'bg-charcoal hover:bg-charcoal-light text-white'
                    }`}
                  >
                    Select {plan.name}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Special Offer Banner */}
      <section className="py-16 lg:py-20 bg-background">
        <div className="container-fisa">
          <div className="relative rounded-sm overflow-hidden border border-charcoal bg-charcoal text-white">
            <div className="grid lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-7 p-8 sm:p-10 lg:p-14 flex flex-col justify-center">
                <p className="text-amber font-semibold text-sm tracking-wide mb-3">
                  20-Hour Block Offer
                </p>
                <h2
                  className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4 leading-tight"
                  style={{ textWrap: 'balance' }}
                >
                  Save 10% on the 20-Hour Package
                </h2>
                <p className="text-white/80 text-lg max-w-xl mb-8 leading-relaxed">
                  Book 20 hours for <span className="text-amber font-semibold tabular-nums">£630</span>{' '}
                  (saving £70 off standard hourly tuition). Includes priority slot scheduling and 2
                  full mock driving tests.
                </p>

                <div>
                  <button
                    type="button"
                    onClick={() => onSelectPlan('Intensive Course')}
                    className="inline-flex items-center justify-center gap-2 bg-amber hover:bg-amber-dark text-charcoal font-display font-semibold uppercase tracking-wider text-sm px-7 h-12 rounded-sm transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber"
                  >
                    <span>Book 20-Hour Package</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 relative min-h-[340px] lg:min-h-[400px]">
                <ResilientImage
                  src={FISA_IMAGES.passedCelebration}
                  alt="FisaDrive student smiling with UK practical driving test pass certificate beside red Toyota training car"
                  className="w-full h-full object-cover object-[50%_22%]"
                  fallbackLabel="20-Hour Intensive Package"
                />
                <div
                  className="hidden lg:block absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-charcoal to-transparent"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
