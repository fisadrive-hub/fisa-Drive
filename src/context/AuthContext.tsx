import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  type User,
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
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
  signingIn: boolean;
  isAdmin: boolean;
  authError: string;
  isEmbeddedFrame: boolean;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<User | null>;
  signOutUser: () => Promise<void>;
  saveProfile: (
    data: Omit<ApplicantProfile, 'userId' | 'updatedAt'>
  ) => Promise<ApplicantProfile>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function checkIsEmbeddedFrame(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

function getFirebaseErrorCode(err: unknown): string {
  if (err && typeof err === 'object' && 'code' in err) {
    return String((err as { code?: unknown }).code || '');
  }
  return '';
}

function formatSignInError(err: unknown, embeddedFrame: boolean): string {
  const code = getFirebaseErrorCode(err);
  const host = typeof window !== 'undefined' ? window.location.hostname : '';

  switch (code) {
    case 'auth/popup-blocked':
      return embeddedFrame
        ? 'Your browser blocked the Google sign-in popup inside this embedded preview. Allow popups for this site or open the app in a new tab to sign in.'
        : 'Your browser blocked the Google sign-in popup. Please allow popups for this site and try again.';
    case 'auth/unauthorized-domain':
      return `Google sign-in is not yet authorized for ${host || 'this domain'}. Add this domain under Firebase Authentication → Settings → Authorized domains.`;
    case 'auth/operation-not-allowed':
      return 'Google Sign-In is currently disabled for this Firebase project.';
    case 'auth/network-request-failed':
      return 'Network error while connecting to Google. Please check your internet connection and try again.';
    case 'auth/web-storage-unsupported':
    case 'auth/internal-error':
      return embeddedFrame
        ? 'Browser privacy settings prevented sign-in inside this embedded frame. Please open the app in a new tab and try again.'
        : 'Browser privacy or cookie settings prevented sign-in. Please allow site cookies and popups, then try again.';
    default: {
      const raw = err instanceof Error ? err.message : '';
      if (raw && !raw.includes('popup-closed-by-user')) {
        return `Sign-in could not be completed (${code || 'unknown error'}). Please try again or open in a new tab.`;
      }
      return 'Sign-in could not be completed. Please try again.';
    }
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [applicantProfile, setApplicantProfile] = useState<ApplicantProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState('');
  const signInLockRef = useRef(false);
  const isEmbeddedFrame = checkIsEmbeddedFrame();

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
    let active = true;

    getRedirectResult(auth)
      .then((result) => {
        if (!active || !result?.user) return;
        setAuthError('');
      })
      .catch((err) => {
        if (!active) return;
        const code = getFirebaseErrorCode(err);
        if (code && code !== 'auth/popup-closed-by-user') {
          console.error('Google redirect sign-in failed:', code, err);
          setAuthError(formatSignInError(err, isEmbeddedFrame));
        }
      });

    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        setAuthError('');
        void loadAccountAndProfile(nextUser);
      } else {
        setApplicantProfile(null);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [isEmbeddedFrame, loadAccountAndProfile]);

  const clearAuthError = useCallback(() => {
    setAuthError('');
  }, []);

  const signInWithGoogle = useCallback(async (): Promise<User | null> => {
    if (signInLockRef.current) return null;
    signInLockRef.current = true;
    setSigningIn(true);
    setAuthError('');

    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user) {
        await loadAccountAndProfile(result.user);
      }
      return result.user;
    } catch (err) {
      const code = getFirebaseErrorCode(err);
      const message = err instanceof Error ? err.message : '';

      if (
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request' ||
        message.includes('popup-closed-by-user') ||
        message.includes('cancelled-popup-request')
      ) {
        return null;
      }

      if (code === 'auth/popup-blocked' && !isEmbeddedFrame) {
        try {
          await signInWithRedirect(auth, googleProvider);
          return null;
        } catch (redirectErr) {
          console.error('Google redirect fallback failed:', redirectErr);
          setAuthError(formatSignInError(redirectErr, isEmbeddedFrame));
          return null;
        }
      }

      console.error('Google sign-in failed:', code, err);
      setAuthError(formatSignInError(err, isEmbeddedFrame));
      return null;
    } finally {
      signInLockRef.current = false;
      setSigningIn(false);
    }
  }, [isEmbeddedFrame, loadAccountAndProfile]);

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
        signingIn,
        isAdmin,
        authError,
        isEmbeddedFrame,
        clearAuthError,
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
