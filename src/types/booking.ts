export type BookingStatus = 'pending' | 'confirmed' | 'cancelled';

export type SheffieldOrRotherham = 'Sheffield' | 'Rotherham';

export type TransmissionPreference = 'Manual' | 'Automatic';

export type ExperienceLevel = 'complete' | 'some' | 'test-ready';

export type SessionDurationHours = 1 | 2 | 3;

export interface ApplicantProfile {
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  address1?: string;
  city: SheffieldOrRotherham;
  postcode: string;
  transmissionPreference: TransmissionPreference;
  experienceLevel: ExperienceLevel;
  updatedAt?: string;
}

export interface LessonBooking {
  id: string;
  userId: string;
  reference: string;
  name: string;
  email: string;
  phone: string;
  address1?: string;
  city: SheffieldOrRotherham;
  postcode: string;
  service: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  endTime?: string; // HH:mm
  durationHours: SessionDurationHours;
  status: BookingStatus;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface ServiceOption {
  id: string;
  title: string;
  shortLabel: string;
  description: string;
  price: string;
  hourlyRate: number;
}

export interface PricingPlan {
  id: string;
  name: string;
  hours: number;
  price: string;
  unit: string;
  autoPrice: string;
  autoUnit: string;
  description: string;
  features: string[];
  popular: boolean;
  serviceValue: string;
}

export interface StudentStory {
  id: string;
  studentName: string;
  location: SheffieldOrRotherham;
  passResult: string;
  comment: string;
  rating: number;
  photoUrl?: string;
  createdByUid: string;
  createdAt: string;
  updatedAt?: string;
}
