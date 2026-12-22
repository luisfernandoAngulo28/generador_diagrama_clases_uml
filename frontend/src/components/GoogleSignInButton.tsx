import { useEffect, useRef, useState } from 'react';
import { fetchGoogleClientId } from '../api/client';

/** Lo mínimo de Google Identity Services (https://accounts.google.com/gsi/client) que usamos. */
interface GoogleIdApi {
  initialize: (options: {
    client_id: string;
    callback: (response: { credential?: string }) => void;
    ux_mode?: 'popup';
  }) => void;
  renderButton: (parent: HTMLElement, options: Record<string, unknown>) => void;
}

declare global {
  interface Window {
    google?: { accounts?: { id?: GoogleIdApi } };
  }
}

const GSI_SRC = 'https://accounts.google.com/gsi/client';
let gsiPromise: Promise<GoogleIdApi> | null = null;

function loadGoogleIdentity(): Promise<GoogleIdApi> {
  gsiPromise ??= new Promise<GoogleIdApi>((resolve, reject) => {
    const done = () => {
      const api = window.google?.accounts?.id;
      if (api) resolve(api);
      else reject(new Error('Google Identity Services no cargó'));
    };
    if (window.google?.accounts?.id) return done();
    const script = document.createElement('script');
    script.src = GSI_SRC;
    script.async = true;
    script.defer = true;
    script.onload = done;
    script.onerror = () => {
      gsiPromise = null;
      reject(new Error('No se pudo cargar el script de Google'));
    };
    document.head.appendChild(script);
  });
  return gsiPromise;
}

interface Props {
  /** Recibe el ID token de Google para canjearlo en el backend. */
  onCredential: (credential: string) => void;
  onError: (message: string) => void;
  mode: 'login' | 'register';
}

/**
 * Botón oficial "Iniciar sesión con Google". Solo aparece si el backend tiene
 * GOOGLE_CLIENT_ID configurado; si no, no se muestra nada.
 */
export function GoogleSignInButton({ onCredential, onError, mode }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [clientId, setClientId] = useState<string | null>(null);
  const callbacks = useRef({ onCredential, onError });
  callbacks.current = { onCredential, onError };

  useEffect(() => {
    let cancelled = false;
    fetchGoogleClientId()
      .then((id) => !cancelled && setClientId(id))
      .catch(() => !cancelled && setClientId(null));
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!clientId || !containerRef.current) return;
    let cancelled = false;
    loadGoogleIdentity()
      .then((api) => {
        if (cancelled || !containerRef.current) return;
        api.initialize({
          client_id: clientId,
          ux_mode: 'popup',
          callback: (response) => {
            if (response.credential) callbacks.current.onCredential(response.credential);
            else callbacks.current.onError('Google no devolvió la cuenta. Intenta de nuevo.');
          },
        });
        containerRef.current.innerHTML = '';
        api.renderButton(containerRef.current, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          shape: 'pill',
          text: mode === 'login' ? 'signin_with' : 'signup_with',
          logo_alignment: 'left',
          locale: 'es',
          width: 300,
        });
      })
      .catch(() => !cancelled && callbacks.current.onError('No se pudo cargar el botón de Google.'));
    return () => {
      cancelled = true;
    };
  }, [clientId, mode]);

  if (!clientId) return null;

  return (
    <>
      <div className="login-card__divider">
        <span>o</span>
      </div>
      <div className="login-card__google" ref={containerRef} />
    </>
  );
}
