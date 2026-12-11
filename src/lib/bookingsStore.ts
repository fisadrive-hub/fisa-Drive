import {
  Timestamp,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import {
  OperationType,
  auth,
  db,
  handleFirestoreError,
} from './firebase';
import type {
  ApplicantProfile,
  BookingStatus,
  ExperienceLevel,
  LessonBooking,
  SheffieldOrRotherham,
  TransmissionPreference,
} from '../types/booking';

const ALLOWED_SERVICES = [
  'Manual Lessons',
  'Automatic Lessons',
  'Intensive Course',
  'Advanced Training',
] as const;

export function buildSlotId(date: string, time: string): string {
  return `${date}_${time.replace(':', '-')}`;
}

export function formatReadableDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/447429494921?text=${encodeURIComponent(message)}`;
}

function timestampToIso(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') return value;
  return new Date().toISOString();
}

export async function ensureUserAccountDoc(user: User): Promise<void> {
  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  const displayName = (user.displayName || user.email?.split('@')[0] || 'Applicant')
    .trim()
    .slice(0, 100);
  const photoURL = (user.photoURL || '').trim().slice(0, 500);

  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      const payload: Record<string, unknown> = {
        uid: user.uid,
        displayName: displayName || 'Applicant',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (photoURL) payload.photoURL = photoURL;
      await setDoc(userRef, payload);
      return;
    }

    const existing = snap.data();
    const needsSync =
      existing.displayName !== displayName ||
      (photoURL && existing.photoURL !== photoURL);

    if (needsSync) {
      const updatePayload: Record<string, unknown> = {
        displayName: displayName || existing.displayName || 'Applicant',
        updatedAt: serverTimestamp(),
      };
      if (photoURL) updatePayload.photoURL = photoURL;
      await updateDoc(userRef, updatePayload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export async function fetchApplicantProfile(
  uid: string
): Promise<ApplicantProfile | null> {
  const path = `users/${uid}/private/applicant`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'private', 'applicant'));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      userId: String(data.userId || uid),
      fullName: String(data.fullName || ''),
      email: String(data.email || ''),
      phone: String(data.phone || ''),
      address1: data.address1 ? String(data.address1) : '',
      city: (data.city === 'Rotherham' ? 'Rotherham' : 'Sheffield') as SheffieldOrRotherham,
      postcode: String(data.postcode || ''),
      transmissionPreference: (data.transmissionPreference === 'Automatic'
        ? 'Automatic'
        : 'Manual') as TransmissionPreference,
      experienceLevel: (['complete', 'some', 'test-ready'].includes(String(data.experienceLevel))
        ? data.experienceLevel
        : 'complete') as ExperienceLevel,
      updatedAt: timestampToIso(data.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveApplicantProfile(
  uid: string,
  profile: Omit<ApplicantProfile, 'userId' | 'updatedAt'>
): Promise<ApplicantProfile> {
  const path = `users/${uid}/private/applicant`;
  const cleanPostcode = profile.postcode
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, '')
    .slice(0, 12);

  const sanitized: Record<string, unknown> = {
    userId: uid,
    fullName: profile.fullName.trim().slice(0, 100),
    email: profile.email.trim().slice(0, 150),
    phone: profile.phone.trim().slice(0, 30),
    city: profile.city === 'Rotherham' ? 'Rotherham' : 'Sheffield',
    postcode: cleanPostcode,
    transmissionPreference:
      profile.transmissionPreference === 'Automatic' ? 'Automatic' : 'Manual',
    experienceLevel: ['complete', 'some', 'test-ready'].includes(profile.experienceLevel)
      ? profile.experienceLevel
      : 'complete',
    updatedAt: serverTimestamp(),
  };

  const addr = (profile.address1 || '').trim().slice(0, 150);
  if (addr) sanitized.address1 = addr;

  try {
    const profileRef = doc(db, 'users', uid, 'private', 'applicant');
    const existingSnap = await getDoc(profileRef);
    if (existingSnap.exists()) {
      await updateDoc(profileRef, sanitized);
    } else {
      await setDoc(profileRef, sanitized);
    }

    return {
      userId: uid,
      fullName: String(sanitized.fullName),
      email: String(sanitized.email),
      phone: String(sanitized.phone),
      address1: addr,
      city: sanitized.city as SheffieldOrRotherham,
      postcode: String(sanitized.postcode),
      transmissionPreference: sanitized.transmissionPreference as TransmissionPreference,
      experienceLevel: sanitized.experienceLevel as ExperienceLevel,
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchTakenSlotsForDate(date: string): Promise<string[]> {
  const path = 'availability';
  try {
    const q = query(
      collection(db, path),
      where('date', '==', date),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => String(d.data().time || ''))
      .filter(Boolean);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export interface CreateBookingInput {
  name: string;
  email: string;
  phone: string;
  address1?: string;
  city: SheffieldOrRotherham;
  postcode: string;
  service: string;
  date: string;
  time: string;
  notes?: string;
}

export async function createAtomicLessonBooking(
  input: CreateBookingInput
): Promise<LessonBooking> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Please sign in with Google to book a lesson.');
  }

  const cleanPostcode = input.postcode
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, '')
    .slice(0, 12);
  const safeService = ALLOWED_SERVICES.includes(
    input.service as (typeof ALLOWED_SERVICES)[number]
  )
    ? input.service
    : 'Manual Lessons';

  const bookingId = `bk_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const slotId = buildSlotId(input.date, input.time);
  const reference = `FD-${Math.floor(100000 + Math.random() * 900000)}`;

  const bookingPayload: Record<string, unknown> = {
    userId: uid,
    reference,
    name: input.name.trim().slice(0, 100),
    email: input.email.trim().slice(0, 150),
    phone: input.phone.trim().slice(0, 30),
    city: input.city === 'Rotherham' ? 'Rotherham' : 'Sheffield',
    postcode: cleanPostcode,
    service: safeService,
    date: input.date,
    time: input.time,
    status: 'pending',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const cleanAddress = (input.address1 || '').trim().slice(0, 150);
  if (cleanAddress) bookingPayload.address1 = cleanAddress;

  const cleanNotes = (input.notes || '').trim().slice(0, 400);
  if (cleanNotes) bookingPayload.notes = cleanNotes;

  const slotPayload = {
    date: input.date,
    time: input.time,
    bookingId,
    createdAt: serverTimestamp(),
  };

  try {
    const slotRef = doc(db, 'availability', slotId);
    const existingSlot = await getDoc(slotRef);
    if (existingSlot.exists()) {
      throw new Error('SLOT_TAKEN');
    }

    const batch = writeBatch(db);
    batch.set(doc(db, 'bookings', bookingId), bookingPayload);
    batch.set(slotRef, slotPayload);
    await batch.commit();

    return {
      id: bookingId,
      userId: uid,
      reference,
      name: String(bookingPayload.name),
      email: String(bookingPayload.email),
      phone: String(bookingPayload.phone),
      address1: cleanAddress,
      city: bookingPayload.city as SheffieldOrRotherham,
      postcode: cleanPostcode,
      service: safeService,
      date: input.date,
      time: input.time,
      status: 'pending',
      notes: cleanNotes || undefined,
      createdAt: new Date().toISOString(),
    };
  } catch (error) {
    if (error instanceof Error && error.message === 'SLOT_TAKEN') {
      throw error;
    }
    handleFirestoreError(error, OperationType.WRITE, `bookings/${bookingId}`);
  }
}

function mapDocToBooking(id: string, data: Record<string, unknown>): LessonBooking {
  return {
    id,
    userId: String(data.userId || ''),
    reference: String(data.reference || ''),
    name: String(data.name || ''),
    email: String(data.email || ''),
    phone: String(data.phone || ''),
    address1: data.address1 ? String(data.address1) : '',
    city: (data.city === 'Rotherham' ? 'Rotherham' : 'Sheffield') as SheffieldOrRotherham,
    postcode: String(data.postcode || ''),
    service: String(data.service || 'Manual Lessons'),
    date: String(data.date || ''),
    time: String(data.time || ''),
    status: (['pending', 'confirmed', 'cancelled'].includes(String(data.status))
      ? data.status
      : 'pending') as BookingStatus,
    notes: data.notes ? String(data.notes) : undefined,
    createdAt: timestampToIso(data.createdAt),
    updatedAt: timestampToIso(data.updatedAt),
  };
}

export async function fetchMyBookings(uid: string): Promise<LessonBooking[]> {
  const path = 'bookings';
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapDocToBooking(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllBookingsForAdmin(): Promise<LessonBooking[]> {
  const path = 'bookings';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapDocToBooking(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function cancelLessonBooking(booking: LessonBooking): Promise<void> {
  const bookingPath = `bookings/${booking.id}`;
  const slotId = buildSlotId(booking.date, booking.time);
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'bookings', booking.id), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });
    batch.delete(doc(db, 'availability', slotId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, bookingPath);
  }
}

export async function updateBookingStatusAsAdmin(
  booking: LessonBooking,
  nextStatus: 'confirmed' | 'cancelled'
): Promise<void> {
  const bookingPath = `bookings/${booking.id}`;
  const slotId = buildSlotId(booking.date, booking.time);
  try {
    if (nextStatus === 'cancelled') {
      const batch = writeBatch(db);
      batch.update(doc(db, 'bookings', booking.id), {
        status: 'cancelled',
        updatedAt: serverTimestamp(),
      });
      batch.delete(doc(db, 'availability', slotId));
      await batch.commit();
      return;
    }

    await updateDoc(doc(db, 'bookings', booking.id), {
      status: 'confirmed',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, bookingPath);
  }
}
