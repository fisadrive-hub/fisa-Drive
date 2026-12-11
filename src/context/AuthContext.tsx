import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  type User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { ADMIN_EMAILS, auth, googleProvider } from '../lib/firebase';
import {
  ensureUserAccountDoc,
  fetchApplicantProfile,
  saveApplicantProfile,
} from '../lib/bookingsStore';
import type { ApplicantProfile } from '../types/booking';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  applicantProfile: ApplicantProfile | null;
  profileLoading: boolean;
  isAdmin: boolean;
  authError: string;
  signInWithGoogle: () => Promise<User | null>;
  signOutUser: () => Promise<void>;
  saveProfile: (
    data: Omit<ApplicantProfile, 'userId' | 'updatedAt'>
  ) => Promise<ApplicantProfile>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [applicantProfile, setApplicantProfile] = useState<ApplicantProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const loadAccountAndProfile = useCallback(async (signedInUser: User) => {
    setProfileLoading(true);
    try {
      await ensureUserAccountDoc(signedInUser);
      const profile = await fetchApplicantProfile(signedInUser.uid);
      setApplicantProfile(profile);
    } catch (err) {
      console.error('Failed to load applicant profile:', err);
    } finally {
      setProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      setAuthError('');
      if (nextUser) {
        void loadAccountAndProfile(nextUser);
      } else {
        setApplicantProfile(null);
      }
    });
    return unsubscribe;
  }, [loadAccountAndProfile]);

  const signInWithGoogle = useCallback(async (): Promise<User | null> => {
    setAuthError('');
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user) {
        await loadAccountAndProfile(result.user);
      }
      return result.user;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to sign in with Google right now.';
      if (!message.includes('popup-closed-by-user')) {
        setAuthError('Sign-in could not be completed. Please allow popups and try again.');
      }
      return null;
    }
  }, [loadAccountAndProfile]);

  const signOutUser = useCallback(async () => {
    setAuthError('');
    await signOut(auth);
    setApplicantProfile(null);
  }, []);

  const saveProfile = useCallback(
    async (data: Omit<ApplicantProfile, 'userId' | 'updatedAt'>) => {
      if (!auth.currentUser) {
        throw new Error('Please sign in first to complete registration.');
      }
      await ensureUserAccountDoc(auth.currentUser);
      const saved = await saveApplicantProfile(auth.currentUser.uid, data);
      setApplicantProfile(saved);
      return saved;
    },
    []
  );

  const refreshProfile = useCallback(async () => {
    if (!auth.currentUser) return;
    await loadAccountAndProfile(auth.currentUser);
  }, [loadAccountAndProfile]);

  const isAdmin = Boolean(
    user &&
      user.email &&
      user.emailVerified &&
      ADMIN_EMAILS.includes(user.email.toLowerCase() as (typeof ADMIN_EMAILS)[number])
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        applicantProfile,
        profileLoading,
        isAdmin,
        authError,
        signInWithGoogle,
        signOutUser,
        saveProfile,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
