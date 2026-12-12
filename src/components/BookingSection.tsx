import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  User,
  X,
} from 'lucide-react';
import {
  CONTACT_INFO,
  LESSON_TIME_SLOTS,
  SESSION_DURATION_OPTIONS,
  TURNAROUND_GAP_MINUTES,
} from '../data/fisadriveData';
import { useAuth } from '../context/AuthContext';
import {
  buildWhatsAppUrl,
  computeLessonEndTime,
  createAtomicLessonBooking,
  fetchTakenSlotsForDate,
  formatBookingTimeRange,
  formatReadableDate,
  isStartTimeAvailable,
  minutesToTimeString,
  timeStringToMinutes,
} from '../lib/bookingsStore';
import { AuthErrorBanner } from './AuthErrorBanner';
import type {
  ExperienceLevel,
  LessonBooking,
  SessionDurationHours,
  SheffieldOrRotherham,
  TransmissionPreference,
} from '../types/booking';

interface BookingSectionProps {
  selectedService: string;
  onServiceChange: (service: string) => void;
  onOpenMyBookings: () => void;
  bookingsVersion: number;
  onBookingCreated: () => void;
}

interface DayOption {
  iso: string;
  dayShort: string;
  dayNum: string;
  monthShort: string;
}

function buildUpcomingDays(count = 12): DayOption[] {
  const days: DayOption[] = [];
  for (let offset = 1; offset <= count; offset++) {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    const iso = d.toISOString().split('T')[0];
    days.push({
      iso,
      dayShort: d.toLocaleDateString('en-GB', { weekday: 'short' }),
      dayNum: d.toLocaleDateString('en-GB', { day: '2-digit' }),
      monthShort: d.toLocaleDateString('en-GB', { month: 'short' }),
    });
  }
  return days;
}

export const BookingSection: React.FC<BookingSectionProps> = ({
  selectedService,
  onServiceChange,
  onOpenMyBookings,
  bookingsVersion,
  onBookingCreated,
}) => {
  const {
    user,
    authReady,
    applicantProfile,
    signingIn,
    signInWithGoogle,
    signOutUser,
    saveProfile,
  } = useAuth();

  const upcomingDays = useMemo(() => buildUpcomingDays(12), []);
  const [selectedDate, setSelectedDate] = useState<string>(upcomingDays[0]?.iso ?? '');
  const [durationHours, setDurationHours] = useState<SessionDurationHours>(1);
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [takenSlots, setTakenSlots] = useState<string[]>([]);
  const [slotsLoading, setSlotsLoading] = useState<boolean>(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    address1: '',
    city: 'Sheffield' as SheffieldOrRotherham,
    postcode: '',
    transmissionPreference: 'Manual' as TransmissionPreference,
    experienceLevel: 'complete' as ExperienceLevel,
    notes: '',
  });

  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<LessonBooking | null>(null);

  // Sync applicant profile / Google user details into form
  useEffect(() => {
    if (applicantProfile) {
      setForm((prev) => ({
        ...prev,
        name: applicantProfile.fullName || prev.name,
        email: applicantProfile.email || prev.email,
        phone: applicantProfile.phone || prev.phone,
        address1: applicantProfile.address1 || prev.address1,
        city: applicantProfile.city || prev.city,
        postcode: applicantProfile.postcode || prev.postcode,
        transmissionPreference:
          applicantProfile.transmissionPreference || prev.transmissionPreference,
        experienceLevel: applicantProfile.experienceLevel || prev.experienceLevel,
      }));
    } else if (user) {
      setForm((prev) => ({
        ...prev,
        name: prev.name || user.displayName || '',
        email: prev.email || user.email || '',
      }));
    }
  }, [user, applicantProfile]);

  // Load real Firestore availability for selected date
  useEffect(() => {
    if (!selectedDate) return;
    let cancelled = false;
    setSlotsLoading(true);

    fetchTakenSlotsForDate(selectedDate)
      .then((occupied) => {
        if (cancelled) return;
        setTakenSlots(occupied);
        setSelectedTime((prevTime) =>
          prevTime && !isStartTimeAvailable(prevTime, durationHours, occupied)
            ? ''
            : prevTime
        );
      })
      .catch((err) => {
        console.error('Could not load slot availability:', err);
      })
      .finally(() => {
        if (!cancelled) setSlotsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedDate, bookingsVersion, durationHours]);

  const openStartSlots = useMemo(
    () =>
      LESSON_TIME_SLOTS.filter((slot) =>
        isStartTimeAvailable(slot, durationHours, takenSlots)
      ),
    [durationHours, takenSlots]
  );

  const handleDurationChange = (nextDuration: SessionDurationHours) => {
    setDurationHours(nextDuration);
    if (
      selectedTime &&
      !isStartTimeAvailable(selectedTime, nextDuration, takenSlots)
    ) {
      setSelectedTime('');
    }
    if (errorMsg) setErrorMsg('');
  };

  const handleFieldChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errorMsg) setErrorMsg('');
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    await signInWithGoogle();
  };

  const validateForm = (): boolean => {
    if (!selectedDate) {
      setErrorMsg('Please choose a preferred lesson date.');
      return false;
    }
    if (!selectedTime) {
      setErrorMsg('Please choose an available time slot.');
      return false;
    }
    if (form.name.trim().length < 2) {
      setErrorMsg('Please enter your full name (at least 2 characters).');
      return false;
    }
    if (form.phone.replace(/\D/g, '').length < 9) {
      setErrorMsg('Please enter a valid UK contact phone number.');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return false;
    }
    if (!selectedService) {
      setErrorMsg('Please choose your preferred course.');
      return false;
    }
    if (!form.transmissionPreference) {
      setErrorMsg('Please choose your transmission preference.');
      return false;
    }
    if (!form.experienceLevel) {
      setErrorMsg('Please choose your current driving experience.');
      return false;
    }
    if (!form.city) {
      setErrorMsg('Please select Sheffield or Rotherham.');
      return false;
    }
    const cleanPostcode = form.postcode.trim().replace(/[^A-Za-z0-9 ]/g, '');
    if (cleanPostcode.length < 5 || cleanPostcode.replace(/\s+/g, '').length < 5) {
      setErrorMsg('Please enter your full pick-up postcode (e.g. S1 1AA).');
      return false;
    }
    if (form.address1.trim().length < 5) {
      setErrorMsg('Please enter your full pick-up address (house number and street name).');
      return false;
    }
    return true;
  };

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    setErrorMsg('');
    setShowReviewModal(true);
  };

  const handleConfirmBooking = async () => {
    setSubmitting(true);
    setErrorMsg('');
    try {
      let activeUser = user;
      if (!activeUser) {
        activeUser = await signInWithGoogle();
        if (!activeUser) {
          setSubmitting(false);
          return;
        }
      }

      const cityVal: SheffieldOrRotherham =
        form.city === 'Rotherham' ? 'Rotherham' : 'Sheffield';

      // Save or update applicant registration profile in Firestore
      await saveProfile({
        fullName: form.name.trim(),
        email: form.email.trim() || activeUser.email || '',
        phone: form.phone.trim(),
        address1: form.address1.trim(),
        city: cityVal,
        postcode: form.postcode.trim().toUpperCase(),
        transmissionPreference: form.transmissionPreference,
        experienceLevel: form.experienceLevel,
      });

      // Atomically reserve lesson + 30-min turnaround blocks + create booking
      const created = await createAtomicLessonBooking({
        name: form.name.trim(),
        email: form.email.trim() || activeUser.email || '',
        phone: form.phone.trim(),
        address1: form.address1.trim(),
        city: cityVal,
        postcode: form.postcode.trim().toUpperCase(),
        service: selectedService,
        date: selectedDate,
        time: selectedTime,
        durationHours,
        notes: form.notes.trim() || undefined,
      });

      setShowReviewModal(false);
      setConfirmedBooking(created);
      setSelectedTime('');
      setForm((prev) => ({ ...prev, notes: '' }));
      onBookingCreated();
    } catch (err) {
      if (err instanceof Error && err.message === 'SLOT_TAKEN') {
        setShowReviewModal(false);
        setSelectedTime('');
        setErrorMsg('That time slot was just booked. Please select another open time.');
        onBookingCreated();
      } else {
        setShowReviewModal(false);
        setErrorMsg('Could not complete your booking right now. Please try again or call Kaz.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-20 lg:py-28 bg-background">
      <div className="container-fisa">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div className="max-w-2xl">
            <p className="text-amber-dark font-semibold text-sm tracking-wide mb-2">
              09. Applicant Registration &amp; Booking
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-charcoal mb-3 leading-tight"
              style={{ textWrap: 'balance' }}
            >
              Register &amp; Book Your <span className="text-amber-dark">First Lesson</span>
            </h2>
            <p className="text-muted-foreground text-lg">
              Sign in with Google to register your pick-up profile, reserve a live slot, and manage
              your lessons anytime.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenMyBookings}
            className="inline-flex items-center justify-center gap-2 border border-border bg-surface hover:border-charcoal text-charcoal font-medium text-sm px-4 py-2.5 rounded-sm transition-colors cursor-pointer whitespace-nowrap self-start"
          >
            <Calendar className="w-4 h-4 text-amber-dark" />
            <span>My Bookings</span>
          </button>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Contact & Trust Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-charcoal text-white rounded-sm p-7">
              <h3 className="font-display text-2xl font-semibold mb-6">Get in Touch</h3>

              <div className="space-y-5">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-sm bg-amber/15 text-amber flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wider text-white/60 mb-1">Phone</p>
                    <a
                      href={CONTACT_INFO.primaryPhoneHref}
                      className="block text-white hover:text-amber transition-colors font-medium tabular-nums"
                    >
                      {CONTACT_INFO.primaryPhone}
                    </a>
                    <a
                      href={CONTACT_INFO.secondaryPhoneHref}
                      className="block text-white/85 hover:text-amber transition-colors font-medium tabular-nums mt-0.5"
                    >
                      {CONTACT_INFO.secondaryPhone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-sm bg-amber/15 text-amber flex items-center justify-center shrink-0">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wider text-white/60 mb-1">
                      Lead Instructor
                    </p>
                    <p className="text-white font-medium">{CONTACT_INFO.instructorName}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-sm bg-amber/15 text-amber flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wider text-white/60 mb-1">Email</p>
                    <a
                      href={CONTACT_INFO.emailHref}
                      className="text-white hover:text-amber transition-colors font-medium"
                    >
                      {CONTACT_INFO.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-sm bg-amber/15 text-amber flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wider text-white/60 mb-1">
                      Service Areas
                    </p>
                    <p className="text-white font-medium">{CONTACT_INFO.coverageSummary}</p>
                  </div>
                </div>
              </div>

              <div className="mt-7 pt-6 border-t border-white/10">
                <a
                  href={buildWhatsAppUrl(
                    "Hi Kaz, I'd like to book a driving lesson with FisaDrive."
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#1D8A48] hover:bg-[#17723B] text-white font-display font-semibold uppercase tracking-wider text-sm h-12 rounded-sm transition-colors"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>Book via WhatsApp</span>
                </a>
              </div>
            </div>

            <div className="bg-amber text-charcoal rounded-sm p-6 grid grid-cols-2 gap-4">
              <div>
                <p className="font-display text-3xl font-bold tabular-nums leading-none">1,000+</p>
                <p className="text-xs font-semibold text-charcoal/80 mt-1">Students Passed</p>
              </div>
              <div>
                <p className="font-display text-3xl font-bold tabular-nums leading-none">98%</p>
                <p className="text-xs font-semibold text-charcoal/80 mt-1">Pass Rate</p>
              </div>
              <div>
                <p className="font-display text-3xl font-bold tabular-nums leading-none">15+ Yrs</p>
                <p className="text-xs font-semibold text-charcoal/80 mt-1">DVSA Experience</p>
              </div>
              <div>
                <p className="font-display text-3xl font-bold tabular-nums leading-none">4.9/5</p>
                <p className="text-xs font-semibold text-charcoal/80 mt-1">Google Reviews</p>
              </div>
            </div>
          </div>

          {/* Right Applicant Registration + Booking Column */}
          <div className="lg:col-span-7 bg-surface border border-border rounded-sm p-6 sm:p-8 space-y-6">
            {/* Applicant Account Status Banner */}
            {authReady && (
              <div className="bg-background border border-border rounded-sm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                {user ? (
                  <>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wider">
                        {applicantProfile ? 'Registered Applicant' : 'Signed In · Complete Registration'}
                      </p>
                      <p className="font-display font-semibold text-charcoal text-lg truncate">
                        {applicantProfile?.fullName || user.displayName || user.email}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={onOpenMyBookings}
                        className="px-3.5 py-2 text-xs font-semibold bg-charcoal text-white hover:bg-charcoal-light rounded-sm transition-colors cursor-pointer whitespace-nowrap"
                      >
                        My Bookings
                      </button>
                      <button
                        type="button"
                        onClick={() => void signOutUser()}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-border hover:border-charcoal text-charcoal rounded-sm transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign out</span>
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <p className="font-display font-semibold text-charcoal text-base">
                        New or Returning Applicant?
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Sign in with Google to save your learner registration and book your lesson
                        slot.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={signingIn}
                      onClick={() => void handleGoogleSignIn()}
                      className="inline-flex items-center justify-center gap-2 bg-charcoal hover:bg-charcoal-light text-white font-display font-semibold uppercase tracking-wider text-xs px-4 py-2.5 rounded-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
                    >
                      {signingIn ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <LogIn className="w-4 h-4 text-amber" />
                      )}
                      <span>Sign in with Google</span>
                    </button>
                  </>
                )}
              </div>
            )}

            <AuthErrorBanner />

            {confirmedBooking ? (
              <div className="py-4 space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-sm bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800 mb-1">
                      Registered &amp; Booked · {confirmedBooking.reference}
                    </p>
                    <h3 className="font-display text-2xl sm:text-3xl font-bold text-charcoal">
                      Lesson Reserved for {confirmedBooking.name}
                    </h3>
                    <p className="text-muted-foreground text-sm mt-1">
                      {formatReadableDate(confirmedBooking.date)} ·{' '}
                      <span className="font-mono tabular-nums font-medium text-charcoal">
                        {formatBookingTimeRange(
                          confirmedBooking.time,
                          confirmedBooking.durationHours,
                          confirmedBooking.endTime
                        )}
                      </span>{' '}
                      · {confirmedBooking.service}
                    </p>
                  </div>
                </div>

                <div className="bg-background border border-border rounded-sm p-5 grid sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-xs text-muted-foreground mb-0.5">Pick-Up Location</p>
                    <p className="font-medium text-charcoal">
                      {[
                        confirmedBooking.address1,
                        confirmedBooking.city,
                        confirmedBooking.postcode,
                      ]
                        .filter(Boolean)
                        .join(', ')}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-0.5">Applicant Contact</p>
                    <p className="font-medium text-charcoal tabular-nums">
                      {confirmedBooking.phone} · {confirmedBooking.email}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <a
                    href={buildWhatsAppUrl(
                      `Hi Kaz, I just registered and requested a ${confirmedBooking.service} session on ${formatReadableDate(
                        confirmedBooking.date
                      )} (${formatBookingTimeRange(
                        confirmedBooking.time,
                        confirmedBooking.durationHours,
                        confirmedBooking.endTime
                      )}) (Ref: ${confirmedBooking.reference}). Pick-up: ${[
                        confirmedBooking.address1,
                        confirmedBooking.city,
                        confirmedBooking.postcode,
                      ]
                        .filter(Boolean)
                        .join(', ')}.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 bg-[#1D8A48] hover:bg-[#17723B] text-white font-display font-semibold uppercase tracking-wider text-sm px-6 h-11 rounded-sm transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>Send WhatsApp Message</span>
                  </a>

                  <button
                    type="button"
                    onClick={onOpenMyBookings}
                    className="inline-flex items-center justify-center bg-charcoal hover:bg-charcoal-light text-white font-display font-semibold uppercase tracking-wider text-sm px-6 h-11 rounded-sm transition-colors cursor-pointer"
                  >
                    View My Bookings
                  </button>

                  <button
                    type="button"
                    onClick={() => setConfirmedBooking(null)}
                    className="inline-flex items-center justify-center border border-border hover:border-charcoal text-charcoal font-medium text-sm px-5 h-11 rounded-sm transition-colors cursor-pointer"
                  >
                    Book Another Slot
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleRequestSubmit} noValidate className="space-y-6">
                {/* Date Picker */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <label className="text-sm font-semibold text-charcoal">
                      1. Choose Lesson Date
                    </label>
                    <span className="text-xs text-muted-foreground">
                      {formatReadableDate(selectedDate)}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                    {upcomingDays.map((day) => {
                      const active = selectedDate === day.iso;
                      return (
                        <button
                          key={day.iso}
                          type="button"
                          onClick={() => setSelectedDate(day.iso)}
                          className={`py-2.5 px-2 rounded-sm border text-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber ${
                            active
                              ? 'bg-charcoal text-white border-charcoal'
                              : 'bg-background text-charcoal border-border hover:border-charcoal/40'
                          }`}
                        >
                          <span className="block text-[11px] uppercase opacity-75">
                            {day.dayShort}
                          </span>
                          <span className="block font-display text-lg font-bold tabular-nums leading-tight">
                            {day.dayNum}
                          </span>
                          <span className="block text-[11px] opacity-75">{day.monthShort}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Session Duration Picker */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <label className="text-sm font-semibold text-charcoal">
                      2. Choose Session Duration
                    </label>
                    <span className="text-xs text-muted-foreground">
                      Includes 30-min break after booking
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2.5">
                    {SESSION_DURATION_OPTIONS.map((opt) => {
                      const active = durationHours === opt.hours;
                      return (
                        <button
                          key={opt.hours}
                          type="button"
                          onClick={() => handleDurationChange(opt.hours)}
                          className={`py-2.5 px-3 rounded-sm border text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber ${
                            active
                              ? 'bg-charcoal text-white border-charcoal'
                              : 'bg-background text-charcoal border-border hover:border-charcoal/40'
                          }`}
                        >
                          <span className="block font-display text-base font-bold tabular-nums leading-tight">
                            {opt.label}
                          </span>
                          <span
                            className={`block text-[11px] mt-0.5 ${
                              active ? 'text-white/75' : 'text-muted-foreground'
                            }`}
                          >
                            {opt.sublabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Time Slot Picker */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <label className="text-sm font-semibold text-charcoal">
                      3. Choose Start Time
                    </label>
                    <span className="text-xs text-muted-foreground tabular-nums inline-flex items-center gap-1.5">
                      {slotsLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      {openStartSlots.length} {durationHours}-hr slots open
                    </span>
                  </div>
                  <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                    {LESSON_TIME_SLOTS.map((slot) => {
                      const available = isStartTimeAvailable(
                        slot,
                        durationHours,
                        takenSlots
                      );
                      const isSelected = selectedTime === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={!available || slotsLoading}
                          onClick={() => {
                            setSelectedTime(slot);
                            if (errorMsg) setErrorMsg('');
                          }}
                          className={`py-2.5 px-2 rounded-sm border text-sm font-mono tabular-nums transition-colors ${
                            !available
                              ? 'bg-muted text-muted-foreground/50 border-border line-through cursor-not-allowed'
                              : isSelected
                                ? 'bg-amber text-charcoal border-amber font-semibold cursor-pointer'
                                : 'bg-background text-charcoal border-border hover:border-charcoal cursor-pointer'
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>

                  {selectedTime && (
                    <div className="mt-2.5 bg-background border border-border rounded-sm px-3.5 py-2 text-xs text-charcoal flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono tabular-nums font-semibold">
                        Session: {formatBookingTimeRange(selectedTime, durationHours)}
                      </span>
                      <span className="text-muted-foreground font-mono tabular-nums">
                        30-min turnaround until{' '}
                        {minutesToTimeString(
                          timeStringToMinutes(
                            computeLessonEndTime(selectedTime, durationHours)
                          ) + TURNAROUND_GAP_MINUTES
                        )}
                      </span>
                    </div>
                  )}
                </div>

                {/* Applicant Registration & Pick-Up Details */}
                <div className="pt-2 border-t border-border space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-charcoal">
                      4. Applicant Registration &amp; Pick-Up Details
                    </p>
                    <span className="text-xs text-muted-foreground">* Required fields</span>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="fd-name" className="block text-sm font-medium text-charcoal mb-1">
                        Full Name *
                      </label>
                      <input
                        id="fd-name"
                        type="text"
                        name="name"
                        value={form.name}
                        onChange={handleFieldChange}
                        placeholder="Alex Taylor"
                        minLength={2}
                        maxLength={100}
                        required
                        className="w-full px-3.5 py-2.5 bg-background border border-border rounded-sm text-sm focus:outline-none focus:ring-2 focus:ring-amber focus:border-charcoal"
                      />
                    </div>
                    <div>
                      <label htmlFor="fd-phone" className="block text-sm font-medium text-charcoal mb-1">
                        Phone Number *
                      </label>
                      <input
                        id="fd-phone"
                        type="tel"
                        name="phone"
                        value={form.phone}
                        onChange={handleFieldChange}
                        placeholder="07700 900123"
                        minLength={7}
                        maxLength={30}
                        required
                        className="w-full px-3.5 py-2.5 bg-background border border-border rounded-sm text-sm focus:outline-none focus:ring-2 focus:ring-amber focus:border-charcoal"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="fd-email" className="block text-sm font-medium text-charcoal mb-1">
                        Email Address *
                      </label>
                      <input
                        id="fd-email"
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleFieldChange}
                        placeholder="alex@example.com"
                        maxLength={150}
                        required
                        className="w-full px-3.5 py-2.5 bg-background border border-border rounded-sm text-sm focus:outline-none focus:ring-2 focus:ring-amber focus:border-charcoal"
                      />
                    </div>
                    <div>
                      <label htmlFor="fd-service" className="block text-sm font-medium text-charcoal mb-1">
                        Preferred Course *
                      </label>
                      <select
                        id="fd-service"
                        name="service"
                        value={selectedService}
                        onChange={(e) => onServiceChange(e.target.value)}
                        required
                        className="w-full px-3.5 py-2.5 bg-background border border-border rounded-sm text-sm focus:outline-none focus:ring-2 focus:ring-amber focus:border-charcoal"
                      >
                        <option value="Manual Lessons">Manual Lessons (From £35/hr)</option>
                        <option value="Automatic Lessons">Automatic Lessons (From £36/hr)</option>
                        <option value="Intensive Course">Intensive Course (Save up to 10%)</option>
                        <option value="Advanced Training">Advanced Training (From £40/hr)</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="fd-transmission"
                        className="block text-sm font-medium text-charcoal mb-1"
                      >
                        Transmission Preference *
                      </label>
                      <select
                        id="fd-transmission"
                        name="transmissionPreference"
                        value={form.transmissionPreference}
                        onChange={handleFieldChange}
                        required
                        className="w-full px-3.5 py-2.5 bg-background border border-border rounded-sm text-sm focus:outline-none focus:ring-2 focus:ring-amber focus:border-charcoal"
                      >
                        <option value="Manual">Manual (From £35/hr)</option>
                        <option value="Automatic">Automatic (From £36/hr)</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="fd-experience"
                        className="block text-sm font-medium text-charcoal mb-1"
                      >
                        Driving Experience *
                      </label>
                      <select
                        id="fd-experience"
                        name="experienceLevel"
                        value={form.experienceLevel}
                        onChange={handleFieldChange}
                        required
                        className="w-full px-3.5 py-2.5 bg-background border border-border rounded-sm text-sm focus:outline-none focus:ring-2 focus:ring-amber focus:border-charcoal"
                      >
                        <option value="complete">Complete Beginner</option>
                        <option value="some">Some Previous Lessons</option>
                        <option value="test-ready">Near Test Ready</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4">
                    <div>
                      <label htmlFor="fd-city" className="block text-sm font-medium text-charcoal mb-1">
                        Area *
                      </label>
                      <select
                        id="fd-city"
                        name="city"
                        value={form.city}
                        onChange={handleFieldChange}
                        required
                        className="w-full px-3.5 py-2.5 bg-background border border-border rounded-sm text-sm focus:outline-none focus:ring-2 focus:ring-amber focus:border-charcoal"
                      >
                        <option value="Sheffield">Sheffield</option>
                        <option value="Rotherham">Rotherham</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="fd-postcode" className="block text-sm font-medium text-charcoal mb-1">
                        Postcode *
                      </label>
                      <input
                        id="fd-postcode"
                        type="text"
                        name="postcode"
                        value={form.postcode}
                        onChange={handleFieldChange}
                        placeholder="S1 1AA"
                        minLength={5}
                        maxLength={12}
                        required
                        className="w-full px-3.5 py-2.5 bg-background border border-border rounded-sm text-sm uppercase focus:outline-none focus:ring-2 focus:ring-amber focus:border-charcoal"
                      />
                    </div>

                    <div>
                      <label htmlFor="fd-address1" className="block text-sm font-medium text-charcoal mb-1">
                        Full Pick-Up Address *
                      </label>
                      <input
                        id="fd-address1"
                        type="text"
                        name="address1"
                        value={form.address1}
                        onChange={handleFieldChange}
                        placeholder="14 Abbeydale Road"
                        minLength={5}
                        maxLength={150}
                        required
                        className="w-full px-3.5 py-2.5 bg-background border border-border rounded-sm text-sm focus:outline-none focus:ring-2 focus:ring-amber focus:border-charcoal"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="fd-notes" className="block text-sm font-medium text-charcoal mb-1">
                      Notes for Kaz (Optional)
                    </label>
                    <input
                      id="fd-notes"
                      type="text"
                      name="notes"
                      value={form.notes}
                      onChange={handleFieldChange}
                      placeholder="Nervous first-timer, university pick-up, or preparing for test date..."
                      maxLength={400}
                      className="w-full px-3.5 py-2.5 bg-background border border-border rounded-sm text-sm focus:outline-none focus:ring-2 focus:ring-amber focus:border-charcoal"
                    />
                  </div>
                </div>

                {errorMsg && (
                  <p
                    role="alert"
                    className="text-sm font-medium text-red-700 bg-red-50 border border-red-200 px-4 py-2.5 rounded-sm"
                  >
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full bg-amber hover:bg-amber-dark text-charcoal font-display font-semibold uppercase tracking-wider text-sm h-12 rounded-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber"
                >
                  {user
                    ? 'Review & Confirm Lesson Request'
                    : 'Continue with Google to Register & Book'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Confirmation Review Modal */}
      {showReviewModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-booking-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/70 backdrop-blur-xs"
        >
          <div className="bg-surface border border-border rounded-sm shadow-2xl w-full max-w-md overflow-hidden">
            <div className="bg-charcoal text-white px-6 py-5 flex items-center justify-between">
              <div>
                <h3 id="confirm-booking-title" className="font-display text-xl font-bold">
                  {user ? 'Confirm Lesson Request' : 'Sign In & Confirm Lesson'}
                </h3>
                <p className="text-xs text-white/70 mt-0.5">
                  {user
                    ? 'Your registration details will be saved to your FisaDrive account.'
                    : 'Sign in with Google to register your profile and lock this slot.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowReviewModal(false)}
                aria-label="Close confirmation dialog"
                className="p-1.5 text-white/70 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-sm">
              <div className="bg-background border border-border rounded-sm p-4 flex items-center gap-3">
                <Clock className="w-5 h-5 text-amber-dark shrink-0" />
                <div>
                  <p className="font-display font-bold text-charcoal text-base">
                    {formatReadableDate(selectedDate)}
                  </p>
                  <p className="text-amber-dark font-semibold font-mono tabular-nums">
                    {formatBookingTimeRange(selectedTime, durationHours)}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Includes a 30-minute break after the session.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-background border border-border rounded-sm p-3">
                  <p className="text-xs text-muted-foreground mb-0.5">Course</p>
                  <p className="font-semibold text-charcoal">{selectedService}</p>
                </div>
                <div className="bg-background border border-border rounded-sm p-3">
                  <p className="text-xs text-muted-foreground mb-0.5">Pick-Up Address</p>
                  <p className="font-semibold text-charcoal">
                    {form.address1}, {form.city}, <span className="uppercase">{form.postcode}</span>
                  </p>
                </div>
              </div>

              <div className="bg-background border border-border rounded-sm p-3">
                <p className="text-xs text-muted-foreground mb-0.5">Applicant</p>
                <p className="font-semibold text-charcoal">{form.name}</p>
                <p className="text-xs text-muted-foreground tabular-nums">
                  {form.phone} · {form.email}
                </p>
              </div>

              <AuthErrorBanner />

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setShowReviewModal(false)}
                  className="flex-1 h-11 border border-border hover:border-charcoal text-charcoal font-medium rounded-sm cursor-pointer disabled:opacity-60"
                >
                  Edit
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleConfirmBooking()}
                  className="flex-1 h-11 inline-flex items-center justify-center gap-2 bg-amber hover:bg-amber-dark text-charcoal font-display font-semibold uppercase tracking-wider rounded-sm cursor-pointer disabled:opacity-60"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{user ? 'Confirm & Book' : 'Google Sign In & Book'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
