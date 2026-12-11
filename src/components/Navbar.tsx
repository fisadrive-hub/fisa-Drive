import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { FisaBrandLogo } from './FisaBrandLogo';

interface NavbarProps {
  activeView: 'home' | 'my-bookings';
  onNavigateHome: (sectionId?: string) => void;
  onBookClick: () => void;
}

const NAV_LINKS = [
  { label: 'Services', id: 'services' },
  { label: 'Instructor', id: 'instructor' },
  { label: 'Pricing', id: 'pricing' },
  { label: 'Areas', id: 'areas' },
  { label: 'FAQ', id: 'faq' },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  onNavigateHome,
  onBookClick,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isSolid = scrolled || activeView !== 'home' || mobileOpen;

  const handleLinkClick = (sectionId: string) => {
    setMobileOpen(false);
    onNavigateHome(sectionId);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-200 ${
        isSolid
          ? 'bg-charcoal/95 backdrop-blur-md border-b border-white/10 shadow-md'
          : 'bg-gradient-to-b from-charcoal/80 to-transparent'
      }`}
    >
      <div className="container-fisa flex items-center justify-between gap-8 h-16 lg:h-20">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            setMobileOpen(false);
            onNavigateHome('home');
          }}
          aria-label="FisaDrive home"
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber rounded-sm whitespace-nowrap shrink-0"
        >
          <FisaBrandLogo tone="light" size="md" />
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(link.id);
              }}
              className="text-sm font-medium text-white/85 hover:text-amber transition-colors duration-150 whitespace-nowrap shrink-0 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber rounded-sm py-1"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action (+ mobile menu button on small screens) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onBookClick();
            }}
            className="hidden md:inline-flex items-center justify-center bg-amber hover:bg-amber-dark text-charcoal font-display font-semibold uppercase tracking-wider text-sm px-5 py-2.5 rounded-sm transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber focus-visible:ring-offset-2 focus-visible:ring-offset-charcoal"
          >
            Book Lesson
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-sm text-white hover:text-amber hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-charcoal border-t border-white/10 px-5 py-5 space-y-2">
          {NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(link.id);
              }}
              className="block py-2.5 px-3 text-base font-medium text-white/90 hover:text-amber hover:bg-white/5 rounded-sm transition-colors"
            >
              {link.label}
            </a>
          ))}
          <div className="pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onBookClick();
              }}
              className="w-full bg-amber hover:bg-amber-dark text-charcoal font-display font-semibold uppercase tracking-wider text-sm py-3 px-4 rounded-sm transition-colors cursor-pointer"
            >
              Book Lesson
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
