import { describe, expect, it } from 'vitest';
import { displayNameFor, toGoogleIdentity, unusablePassword } from './google-identity.js';

describe('toGoogleIdentity', () => {
  it('acepta un correo verificado y lo pasa a minúsculas', () => {
    expect(toGoogleIdentity({ email: 'Ana@Gmail.com', email_verified: true, name: ' Ana ' })).toEqual({
      email: 'ana@gmail.com',
      emailVerified: true,
      name: 'Ana',
    });
  });

  it('rechaza correos sin verificar o ausentes', () => {
    expect(toGoogleIdentity({ email: 'ana@gmail.com', email_verified: false })).toBeNull();
    expect(toGoogleIdentity({ email: 'ana@gmail.com' })).toBeNull();
    expect(toGoogleIdentity({ email_verified: true })).toBeNull();
    expect(toGoogleIdentity(undefined)).toBeNull();
  });
});

describe('displayNameFor', () => {
  it('usa el nombre de Google o, si falta, la parte local del correo', () => {
    expect(displayNameFor({ email: 'ana@gmail.com', emailVerified: true, name: 'Ana Pérez' })).toBe('Ana Pérez');
    expect(displayNameFor({ email: 'beto.r@gmail.com', emailVerified: true })).toBe('beto.r');
    expect(displayNameFor({ email: 'x@gmail.com', emailVerified: true })).toBe('x@gmail.com');
  });
});

describe('unusablePassword', () => {
  it('genera valores largos y distintos', () => {
    const a = unusablePassword();
    expect(a.length).toBeGreaterThanOrEqual(40);
    expect(unusablePassword()).not.toBe(a);
  });
});
