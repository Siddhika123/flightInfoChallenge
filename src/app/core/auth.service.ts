import { Injectable, computed, signal } from '@angular/core';

/**
 * Lightweight client-side username/password authentication.
 *
 * The demo account's password is never stored in plain text: only a salted
 * SHA-256 digest is compared. The session lives in sessionStorage, so it is
 * cleared when the tab closes. A route guard (see auth.guard.ts) denies access
 * to the flight form unless a session exists.
 *
 * NOTE: this is a client-only gate suitable for this exercise. A production
 * system would verify credentials server-side (e.g. Firebase Auth).
 */
const SALT = 'flight-info-challenge:';
const SESSION_KEY = 'fic.session';

const ACCOUNTS: Record<string, string> = {
  // demo@flightinfo.dev / Flight2026!
  'demo@flightinfo.dev': 'a7aa18d34a05b5379c21ceb91467ef5ca3aded7b7e2111794504680ffd94aaa2',
};

async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly _user = signal<string | null>(this.readSession());

  readonly user = this._user.asReadonly();
  readonly isAuthenticated = computed(() => this._user() !== null);

  async login(email: string, password: string): Promise<boolean> {
    const key = email.trim().toLowerCase();
    const expected = ACCOUNTS[key];
    const actual = await sha256Hex(SALT + password);
    if (!expected || expected !== actual) {
      return false;
    }
    this.writeSession(key);
    this._user.set(key);
    return true;
  }

  logout(): void {
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      /* storage unavailable */
    }
    this._user.set(null);
  }

  private readSession(): string | null {
    try {
      const value = sessionStorage.getItem(SESSION_KEY);
      return value && value in ACCOUNTS ? value : null;
    } catch {
      return null;
    }
  }

  private writeSession(email: string): void {
    try {
      sessionStorage.setItem(SESSION_KEY, email);
    } catch {
      /* storage unavailable: session lasts for this page load only */
    }
  }
}
