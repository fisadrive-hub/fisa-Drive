import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  LogIn,
  LogOut,
  MapPin,
  MessageCircle,
  Shield,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  buildWhatsAppUrl,
  cancelLessonBooking,
  fetchMyBookings,
  formatBookingTimeRange,
  formatReadableDate,
} from '../lib/bookingsStore';
import { AuthErrorBanner } from './AuthErrorBanner';
import type {
  ExperienceLevel,
  LessonBooking,
  SheffieldOrRotherham,
  TransmissionPreference,
} from '../types/booking';

interface MyBookingsViewProps {
  onBackHome: () => void;
  onBookNewLesson: () => void;
  onOpenAdmin: () => void;
  onBookingsMutated: () => void;
}

export const MyBookingsView: React.FC<MyBookingsViewProps> = ({
  onBackHome,
  onBookNewLesson,
  onOpenAdmin,
  onBookingsMutated,
}) => {
  const {
    user,
    authReady,
    applicantProfile,
    signingIn,
    isAdmin,
    signInWithGoogle,
    signOutUser,
    saveProfile,
  } = useAuth();

  const [bookings, setBookings] = useState<LessonBooking[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'active' | 'cancelled' | 'all'>('active');

  const [editingProfile, setEditingProfile] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    address1: '',
    city: 'Sheffield' as SheffieldOrRotherham,
    postcode: '',
    transmissionPreference: 'Manual' as TransmissionPreference,
    experienceLevel: 'complete' as ExperienceLevel,
  });

  useEffect(() => {
    if (applicantProfile) {
      setProfileForm({
        fullName: applicantProfile.fullName,
        email: applicantProfile.email,
        phone: applicantProfile.phone,
        address1: applicantProfile.address1 || '',
        city: applicantProfile.city,
        postcode: applicantProfile.postcode,
        transmissionPreference: applicantProfile.transmissionPreference,
        experienceLevel: applicantProfile.experienceLevel,
      });
    } else if (user) {
      setProfileForm((prev) => ({
        ...prev,
        fullName: user.displayName || '',
        email: user.email || '',
      }));
    }
  }, [applicantProfile, user]);

  useEffect(() => {
    if (!authReady || !user) {
      setBookings([]);
      return;
    }

    let cancelled = false;
    setLoading(true);
    fetchMyBookings(user.uid)
      .then((list) => {
        if (!cancelled) setBookings(list);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  const filtered = useMemo(() => {
    if (filter === 'active') return bookings.filter((b) => b.status !== 'cancelled');
    if (filter === 'cancelled') return bookings.filter((b) => b.status === 'cancelled');
    return bookings;
  }, [bookings, filter]);

  const handleCancel = async (booking: LessonBooking) => {
    setBusyId(booking.id);
    try {
      await cancelLessonBooking(booking);
      setBookings((prev) =>
        prev.map((b) => (b.id === booking.id ? { ...b, status: 'cancelled' } : b))
      );
      onBookingsMutated();
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await saveProfile(profileForm);
      setEditingProfile(false);
    } finally {
      setSavingProfile(false);
    }
  };

  if (!authReady) {
    return (
      <div className="container-fisa pt-32 pb-24 flex justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-amber-dark" />
      </div>
    );
  }

  return (
    <div className="container-fisa pt-28 pb-20 lg:pt-32 min-h-[70vh]">
      <div className="max-w-4xl mx-auto">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-charcoal mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to FisaDrive Home</span>
        </button>

        {!user ? (
          <div className="bg-surface border border-border rounded-sm p-10 text-center max-w-lg mx-auto">
            <h1 className="font-display text-3xl font-bold text-charcoal mb-3">
              Applicant Sign In
            </h1>
            <p className="text-muted-foreground text-sm leading-relaxed mb-6">
              Sign in with the Google account you used to register with FisaDrive to view your
              profile, check confirmation status, or cancel a scheduled lesson.
            </p>
            <AuthErrorBanner className="mb-5 text-left" />
            <button
              type="button"
              disabled={signingIn}
              onClick={() => void signInWithGoogle()}
              className="inline-flex items-center justify-center gap-2 bg-amber hover:bg-amber-dark text-charcoal font-display font-semibold uppercase tracking-wider text-sm px-6 py-3 rounded-sm cursor-pointer disabled:opacity-60"
            >
              {signingIn ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <LogIn className="w-4 h-4" />
              )}
              <span>Sign in with Google</span>
            </button>
          </div>
        ) : (
          <>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <h1 className="font-display text-3xl sm:text-4xl font-bold text-charcoal">
                  My Driving Lessons
                </h1>
                <p className="text-muted-foreground text-sm mt-1">
                  Signed in as {user.email}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {isAdmin && (
                  <button
                    type="button"
                    onClick={onOpenAdmin}
                    className="inline-flex items-center gap-1.5 border border-charcoal bg-charcoal text-white hover:bg-charcoal-light font-display font-semibold uppercase tracking-wider text-xs px-4 py-2.5 rounded-sm cursor-pointer whitespace-nowrap"
                  >
                    <Shield className="w-3.5 h-3.5 text-amber" />
                    <span>Instructor Portal</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onBookNewLesson}
                  className="bg-amber hover:bg-amber-dark text-charcoal font-display font-semibold uppercase tracking-wider text-sm px-5 py-2.5 rounded-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  Book Another Lesson
                </button>
                <button
                  type="button"
                  onClick={() => void signOutUser()}
                  className="inline-flex items-center gap-1.5 border border-border hover:border-charcoal text-charcoal text-sm px-4 py-2.5 rounded-sm cursor-pointer whitespace-nowrap"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign out</span>
                </button>
              </div>
            </div>

            {/* Registered Applicant Profile Card */}
            <div className="bg-surface border border-border rounded-sm p-6 mb-8">
              <div className="flex items-center justify-between gap-4 mb-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-charcoal">
                    Applicant Registration Profile
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Used to pre-fill your pick-up location and course preference.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingProfile((prev) => !prev)}
                  className="text-sm font-medium text-charcoal hover:text-amber-dark underline underline-offset-4 cursor-pointer"
                >
                  {editingProfile ? 'Cancel' : applicantProfile ? 'Edit Details' : 'Complete Registration'}
                </button>
              </div>

              {editingProfile ? (
                <form onSubmit={(e) => void handleSaveProfile(e)} className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-border">
                  <div>
                    <label className="block text-xs font-semibold text-charcoal mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={100}
                      value={profileForm.fullName}
                      onChange={(e) => setProfileForm((p) => ({ ...p, fullName: e.target.value }))}
                      className="w-full px-3 py-2 bg-background border border-border rounded-sm text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-charcoal mb-1">Phone *</label>
                    <input
                      type="tel"
                      required
                      minLength={7}
                      maxLength={30}
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                      className="w-full px-3 py-2 bg-background border border-border rounded-sm text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-charcoal mb-1">
                      Full Pick-Up Address *
                    </label>
                    <input
                      type="text"
                      required
                      minLength={5}
                      maxLength={150}
                      placeholder="14 Abbeydale Road"
                      value={profileForm.address1}
                      onChange={(e) => setProfileForm((p) => ({ ...p, address1: e.target.value }))}
                      className="w-full px-3 py-2 bg-background border border-border rounded-sm text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-charcoal mb-1">Area *</label>
                    <select
                      required
                      value={profileForm.city}
                      onChange={(e) =>
                        setProfileForm((p) => ({
                          ...p,
                          city: e.target.value as SheffieldOrRotherham,
                        }))
                      }
                      className="w-full px-3 py-2 bg-background border border-border rounded-sm text-sm"
                    >
                      <option value="Sheffield">Sheffield</option>
                      <option value="Rotherham">Rotherham</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-charcoal mb-1">Postcode *</label>
                    <input
                      type="text"
                      required
                      minLength={5}
                      maxLength={12}
                      placeholder="S1 1AA"
                      value={profileForm.postcode}
                      onChange={(e) => setProfileForm((p) => ({ ...p, postcode: e.target.value }))}
                      className="w-full px-3 py-2 bg-background border border-border rounded-sm text-sm uppercase"
                    />
                  </div>
                  <div className="sm:col-span-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={savingProfile}
                      className="inline-flex items-center gap-2 bg-charcoal text-white hover:bg-charcoal-light font-display font-semibold uppercase tracking-wider text-xs px-5 py-2.5 rounded-sm cursor-pointer disabled:opacity-60"
                    >
                      {savingProfile && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      <span>Save Registration</span>
                    </button>
                  </div>
                </form>
              ) : applicantProfile ? (
                <div className="grid sm:grid-cols-3 gap-4 text-sm pt-2 border-t border-border">
                  <div>
                    <p className="text-xs text-muted-foreground">Learner</p>
                    <p className="font-medium text-charcoal">{applicantProfile.fullName}</p>
                    <p className="text-xs text-muted-foreground tabular-nums">{applicantProfile.phone}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Pick-Up Area</p>
                    <p className="font-medium text-charcoal">
                      {[applicantProfile.address1, applicantProfile.city, applicantProfile.postcode]
                        .filter(Boolean)
                        .join(', ')}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Preference</p>
                    <p className="font-medium text-charcoal">
                      {applicantProfile.transmissionPreference} Tuition
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground pt-2 border-t border-border">
                  Your registration profile will be saved automatically when you book your first
                  lesson, or click “Complete Registration” above.
                </p>
              )}
            </div>

            {/* Filter Tabs */}
            <div className="inline-flex items-center gap-1 p-1 bg-muted rounded-sm border border-border mb-6">
              {[
                { id: 'active', label: 'Upcoming' },
                { id: 'cancelled', label: 'Cancelled' },
                { id: 'all', label: 'All Requests' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id as 'active' | 'cancelled' | 'all')}
                  className={`px-4 py-1.5 text-sm font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                    filter === tab.id
                      ? 'bg-charcoal text-white'
                      : 'text-charcoal/75 hover:text-charcoal'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="py-12 flex justify-center">
                <Loader2 className="w-6 h-6 animate-spin text-amber-dark" />
              </div>
            ) : filtered.length === 0 ? (
              <div className="bg-surface border border-border rounded-sm p-10 text-center">
                <Calendar className="w-10 h-10 text-amber-dark mx-auto mb-3" />
                <h2 className="font-display text-xl font-semibold text-charcoal mb-2">
                  No lessons in this view yet
                </h2>
                <p className="text-muted-foreground text-sm max-w-md mx-auto mb-6">
                  Choose an open slot in our schedule to reserve your manual, automatic, or
                  intensive driving lesson with Kaz.
                </p>
                <button
                  type="button"
                  onClick={onBookNewLesson}
                  className="bg-charcoal hover:bg-charcoal-light text-white font-display font-semibold uppercase tracking-wider text-sm px-6 py-2.5 rounded-sm cursor-pointer"
                >
                  Schedule a Lesson
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {filtered.map((booking) => (
                  <div
                    key={booking.id}
                    className="bg-surface border border-border rounded-sm p-6 flex flex-col md:flex-row md:items-center justify-between gap-5"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2.5 text-xs">
                        <span className="font-mono font-semibold text-charcoal tabular-nums">
                          {booking.reference}
                        </span>
                        <span aria-hidden="true">·</span>
                        {booking.status === 'pending' && (
                          <span className="inline-flex items-center gap-1 font-semibold text-amber-dark">
                            <Clock className="w-3.5 h-3.5" />
                            Awaiting Confirmation
                          </span>
                        )}
                        {booking.status === 'confirmed' && (
                          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Confirmed by Kaz
                          </span>
                        )}
                        {booking.status === 'cancelled' && (
                          <span className="inline-flex items-center gap-1 font-semibold text-muted-foreground">
                            <XCircle className="w-3.5 h-3.5" />
                            Cancelled
                          </span>
                        )}
                      </div>

                      <h3 className="font-display text-xl font-bold text-charcoal">
                        {booking.service} — {booking.name}
                      </h3>

                      <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-charcoal/85">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-4 h-4 text-amber-dark" />
                          {formatReadableDate(booking.date)}
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                          <Clock className="w-4 h-4 text-amber-dark" />
                          {formatBookingTimeRange(
                            booking.time,
                            booking.durationHours,
                            booking.endTime
                          )}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="w-4 h-4 text-amber-dark" />
                          {[booking.address1, booking.city, booking.postcode]
                            .filter(Boolean)
                            .join(', ')}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      <a
                        href={buildWhatsAppUrl(
                          `Hi Kaz, checking in about my ${booking.service} lesson on ${formatReadableDate(
                            booking.date
                          )} (${formatBookingTimeRange(
                            booking.time,
                            booking.durationHours,
                            booking.endTime
                          )}) (Ref: ${booking.reference}).`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#1D8A48] hover:bg-[#17723B] text-white rounded-sm transition-colors whitespace-nowrap"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp Kaz</span>
                      </a>

                      {booking.status !== 'cancelled' && (
                        <button
                          type="button"
                          disabled={busyId === booking.id}
                          onClick={() => void handleCancel(booking)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-red-300 text-red-700 hover:bg-red-50 rounded-sm transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
                        >
                          {busyId === booking.id && (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          )}
                          <span>Cancel Lesson</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
