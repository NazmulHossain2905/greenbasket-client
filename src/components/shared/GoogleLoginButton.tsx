'use client';

// Google Social Login button. Uses Google Identity Services (GIS) script with
// the public OAuth client ID; the returned ID token is verified by the backend.

import { useEffect, useRef, useState, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';

export default function GoogleLoginButton({ onSuccess, label = 'Continue with Google' }: { onSuccess?: (user: any) => void; label?: string }) {
  const { loginWithGoogle } = useAuth();
  // if the GIS script is already on the page (e.g. another instance loaded
  // it), start ready; the rendered markup does not depend on this flag, so
  // the server/client initial values cannot cause a hydration mismatch
  const [scriptReady, setScriptReady] = useState(
    () => typeof window !== 'undefined' && !!(window as any).google?.accounts?.id
  );
  const [loading, setLoading] = useState(false);
  const btnRef = useRef(null);
  const clientRef = useRef(null);
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  // callback stored in a ref so the GIS client always sees the latest version
  const handleCredential = useCallback(
    async (response) => {
      setLoading(true);
      try {
        const user = await loginWithGoogle(response.credential);
        toast.success(`Welcome, ${user.name}!`);
        onSuccess?.(user);
      } catch (err) {
        toast.error(err.message || 'Google sign-in failed');
      } finally {
        setLoading(false);
      }
    },
    [loginWithGoogle, onSuccess]
  );
  const cbRef = useRef(handleCredential);
  useEffect(() => {
    cbRef.current = handleCredential;
  }, [handleCredential]);

  // load GIS script once
  useEffect(() => {
    if (!clientId || clientId.startsWith('placeholder')) return;
    if ((window as any).google?.accounts?.id) return;
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.defer = true;
    s.onload = () => setScriptReady(true);
    s.onerror = () => toast.error('Could not load Google Sign-In. Check your connection.');
    document.head.appendChild(s);
  }, [clientId]);

  // initialize the GIS button
  useEffect(() => {
    if (!scriptReady || !btnRef.current || clientRef.current) return;
    try {
      clientRef.current = (window as any).google.accounts.id.initialize({
        client_id: clientId,
        callback: (resp) => cbRef.current(resp),
        ux_mode: 'popup',
      });
      (window as any).google.accounts.id.renderButton(btnRef.current, {
        theme: 'outline',
        size: 'large',
        shape: 'pill',
        text: 'continue_with',
        width: 320,
      });
    } catch {
      // GIS failed to initialize; manual fallback message is rendered below
    }
  }, [scriptReady, clientId]);

  const notConfigured = !clientId || clientId.startsWith('placeholder');

  return (
    <div className="flex w-full flex-col items-center gap-2">
      {loading && (
        <p className="flex items-center gap-2 text-xs text-gray-500">
          <span className="h-3 w-3 animate-spin rounded-full border-2 border-brand border-t-transparent" />
          Signing in with Google...
        </p>
      )}
      {notConfigured ? (
        <button
          type="button"
          onClick={() =>
            toast.info('Google login is not configured yet. Add NEXT_PUBLIC_GOOGLE_CLIENT_ID (see README).')
          }
          className="flex w-full items-center justify-center gap-3 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50"
        >
          <GoogleIcon /> {label}
        </button>
      ) : (
        <div ref={btnRef} className="flex w-full justify-center" />
      )}
      <p className="text-[11px] leading-4 text-gray-400">
        Google login needs a Google OAuth Client ID — see the README setup section.
      </p>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24s.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}
