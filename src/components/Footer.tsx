import React from 'react';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { CONTACT_INFO } from '../data/fisadriveData';
import { buildWhatsAppUrl } from '../lib/bookingsStore';
import { FisaBrandLogo } from './FisaBrandLogo';

interface FooterProps {
  onNavigateHome: (sectionId?: string) => void;
  onOpenMyBookings: () => void;
  onOpenAdmin?: () => void;
  isAdmin?: boolean;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigateHome,
  onOpenMyBookings,
  onOpenAdmin,
  isAdmin = false,
}) => {
  return (
    <footer className="bg-charcoal text-white border-t border-white/10">
      <div className="container-fisa py-14 lg:py-16">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div>
            <div className="mb-4">
              <FisaBrandLogo tone="light" size="md" />
            </div>
            <p className="text-white/70 text-sm leading-relaxed mb-5">
              Professional manual, automatic, and intensive driving tuition across Sheffield and
              Rotherham with DVSA approved instructor Kaz.
            </p>
            <a
              href={buildWhatsAppUrl(
                "Hi Kaz, I'd like to enquire about driving lessons with FisaDrive."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm text-amber hover:underline font-medium"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-display text-white font-semibold text-sm uppercase tracking-wider mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: 'Home', id: 'home' },
                { label: 'Services', id: 'services' },
                { label: 'Pricing', id: 'pricing' },
                { label: 'Areas', id: 'areas' },
                { label: 'FAQ', id: 'faq' },
                { label: 'Book a Lesson', id: 'contact' },
              ].map((link) => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateHome(link.id);
                    }}
                    className="text-white/70 hover:text-amber transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={onOpenMyBookings}
                  className="text-amber hover:underline transition-colors cursor-pointer"
                >
                  My Bookings
                </button>
              </li>
              {isAdmin && onOpenAdmin && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenAdmin}
                    className="text-white/70 hover:text-amber transition-colors cursor-pointer"
                  >
                    Instructor Portal
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Our Services */}
          <div>
            <h3 className="font-display text-white font-semibold text-sm uppercase tracking-wider mb-4">
              Our Services
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                'Manual Driving Lessons',
                'Automatic Driving Lessons',
                'Intensive Driving Courses',
                'Advanced Driving Training',
              ].map((service) => (
                <li key={service}>
                  <a
                    href="#services"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateHome('services');
                    }}
                    className="text-white/70 hover:text-amber transition-colors"
                  >
                    {service}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-display text-white font-semibold text-sm uppercase tracking-wider mb-4">
              Contact
            </h3>
            <ul className="space-y-3 text-sm">
              <li>
                <a
                  href={CONTACT_INFO.primaryPhoneHref}
                  className="flex items-center gap-2.5 text-white/75 hover:text-amber transition-colors tabular-nums"
                >
                  <Phone className="w-4 h-4 shrink-0 text-amber" />
                  <span>{CONTACT_INFO.primaryPhone}</span>
                </a>
              </li>
              <li>
                <a
                  href={CONTACT_INFO.secondaryPhoneHref}
                  className="flex items-center gap-2.5 text-white/75 hover:text-amber transition-colors tabular-nums"
                >
                  <Phone className="w-4 h-4 shrink-0 text-amber" />
                  <span>{CONTACT_INFO.secondaryPhone}</span>
                </a>
              </li>
              <li>
                <a
                  href={CONTACT_INFO.emailHref}
                  className="flex items-center gap-2.5 text-white/75 hover:text-amber transition-colors"
                >
                  <Mail className="w-4 h-4 shrink-0 text-amber" />
                  <span>{CONTACT_INFO.email}</span>
                </a>
              </li>
              <li className="flex items-center gap-2.5 text-white/75">
                <MapPin className="w-4 h-4 shrink-0 text-amber" />
                <span>{CONTACT_INFO.coverageSummary}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-12 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-white/55">
          <p>© {new Date().getFullYear()} FisaDrive. All rights reserved.</p>
          <p>DVSA Approved Driving Tuition · Sheffield &amp; Rotherham</p>
        </div>
      </div>
    </footer>
  );
};
