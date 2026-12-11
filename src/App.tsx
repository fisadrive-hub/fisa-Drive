import { useEffect, useState } from 'react';
import { AdminBookingsView } from './components/AdminBookingsView';
import { BookingSection } from './components/BookingSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { HowItWorksAndWhyUs } from './components/HowItWorksAndWhyUs';
import { MyBookingsView } from './components/MyBookingsView';
import { Navbar } from './components/Navbar';
import { PricingAndOffers } from './components/PricingAndOffers';
import { ServicesAndInstructor } from './components/ServicesAndInstructor';
import { TestimonialsAreasFaq } from './components/TestimonialsAreasFaq';
import { AuthProvider, useAuth } from './context/AuthContext';

type ViewMode = 'home' | 'my-bookings' | 'admin' | 'admin-stories';

function getViewFromHash(): ViewMode {
  if (window.location.hash.startsWith('#/admin/stories')) return 'admin-stories';
  if (window.location.hash.startsWith('#/admin')) return 'admin';
  if (window.location.hash.startsWith('#/my-bookings')) return 'my-bookings';
  return 'home';
}

function FisaDriveAppShell() {
  const { isAdmin } = useAuth();
  const [view, setView] = useState<ViewMode>(() => getViewFromHash());
  const [selectedService, setSelectedService] = useState<string>('Manual Lessons');
  const [bookingsVersion, setBookingsVersion] = useState<number>(0);
  const [storiesVersion, setStoriesVersion] = useState<number>(0);

  useEffect(() => {
    const onHashChange = () => {
      const next = getViewFromHash();
      setView(next);
      if (next !== 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateHomeAndScroll = (sectionId?: string) => {
    if (view !== 'home') {
      window.location.hash = sectionId ? `#${sectionId}` : '#home';
      setView('home');
      requestAnimationFrame(() => {
        if (sectionId) {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
      return;
    }

    if (sectionId) {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBookWithService = (serviceLabel: string) => {
    setSelectedService(serviceLabel);
    navigateHomeAndScroll('contact');
  };

  const openMyBookings = () => {
    window.location.hash = '#/my-bookings';
    setView('my-bookings');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openAdmin = (section: 'bookings' | 'stories' = 'bookings') => {
    window.location.hash = section === 'stories' ? '#/admin/stories' : '#/admin';
    setView(section === 'stories' ? 'admin-stories' : 'admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-charcoal">
      <Navbar
        activeView={view === 'home' ? 'home' : 'my-bookings'}
        onNavigateHome={navigateHomeAndScroll}
        onBookClick={() => navigateHomeAndScroll('contact')}
      />

      {view === 'home' ? (
        <main className="flex-1">
          <HeroSection
            onStartLessons={() => navigateHomeAndScroll('contact')}
            onExploreCourses={() => navigateHomeAndScroll('services')}
          />
          <ServicesAndInstructor onSelectService={handleBookWithService} />
          <HowItWorksAndWhyUs />
          <PricingAndOffers onSelectPlan={handleBookWithService} />
          <TestimonialsAreasFaq
            onBookWithService={handleBookWithService}
            onOpenStudentUploader={() => openAdmin('stories')}
            storiesVersion={storiesVersion}
          />
          <BookingSection
            selectedService={selectedService}
            onServiceChange={setSelectedService}
            onOpenMyBookings={openMyBookings}
            bookingsVersion={bookingsVersion}
            onBookingCreated={() => setBookingsVersion((v) => v + 1)}
          />
        </main>
      ) : view === 'admin' || view === 'admin-stories' ? (
        <main className="flex-1">
          <AdminBookingsView
            initialSection={view === 'admin-stories' ? 'stories' : 'bookings'}
            onBackHome={() => navigateHomeAndScroll('home')}
            onBookingsMutated={() => setBookingsVersion((v) => v + 1)}
            onStoriesMutated={() => setStoriesVersion((v) => v + 1)}
          />
        </main>
      ) : (
        <main className="flex-1">
          <MyBookingsView
            onBackHome={() => navigateHomeAndScroll('home')}
            onBookNewLesson={() => navigateHomeAndScroll('contact')}
            onOpenAdmin={() => openAdmin('bookings')}
            onBookingsMutated={() => setBookingsVersion((v) => v + 1)}
          />
        </main>
      )}

      <Footer
        onNavigateHome={navigateHomeAndScroll}
        onOpenMyBookings={openMyBookings}
        onOpenAdmin={() => openAdmin('stories')}
        isAdmin={isAdmin}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <FisaDriveAppShell />
      </AuthProvider>
    </ErrorBoundary>
  );
}
