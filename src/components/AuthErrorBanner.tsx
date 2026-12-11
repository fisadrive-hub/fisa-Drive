import React from 'react';
import { ExternalLink } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface AuthErrorBannerProps {
  className?: string;
}

export const AuthErrorBanner: React.FC<AuthErrorBannerProps> = ({ className = '' }) => {
  const { authError, isEmbeddedFrame } = useAuth();
  if (!authError) return null;

  const currentHref = typeof window !== 'undefined' ? window.location.href : '/';

  return (
    <div
      role="alert"
      className={`text-sm font-medium text-red-700 bg-red-50 border border-red-200 px-4 py-3 rounded-sm space-y-2 ${className}`}
    >
      <p>{authError}</p>
      {isEmbeddedFrame && (
        <a
          href={currentHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-charcoal bg-white hover:bg-amber/20 border border-red-300 px-3 py-1.5 rounded-sm transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>Open FisaDrive in New Tab to Sign In</span>
        </a>
      )}
    </div>
  );
};
