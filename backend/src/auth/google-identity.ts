import { randomBytes } from 'node:crypto';

/** Datos de una cuenta de Google ya verificada por Google (firma, audiencia y vencimiento). */
export interface GoogleIdentity {
  email: string;
  emailVerified: boolean;
  name?: string;
}

/** Los campos del ID token de Google que usamos. */
export interface GoogleTokenPayload {
  email?: string;
  email_verified?: boolean;
  name?: string;
}

/**
 * Convierte el payload del ID token en una identidad utilizable, o null si el
 * correo falta o Google no lo verificó (no se confía en correos sin verificar).
 */
export function toGoogleIdentity(payload: GoogleTokenPayload | undefined): GoogleIdentity | null {
  if (!payload?.email || payload.email_verified !== true) return null;
  return {
    email: payload.email.toLowerCase(),
    emailVerified: true,
    name: payload.name?.trim() || undefined,
  };
}

/** Nombre visible para una cuenta nueva: el de Google o la parte local del correo. */
export function displayNameFor(identity: GoogleIdentity): string {
  const name = identity.name ?? identity.email.split('@')[0];
  return name.length >= 2 ? name.slice(0, 80) : identity.email.slice(0, 80);
}

/**
 * Contraseña aleatoria que nadie conoce para cuentas creadas con Google: la
 * columna passwordHash es obligatoria y así el login por contraseña queda
 * cerrado hasta que el usuario defina una (no puede, porque no conoce esta).
 */
export function unusablePassword(): string {
  return randomBytes(32).toString('base64url');
}
