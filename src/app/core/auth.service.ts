import { Injectable, computed, signal } from '@angular/core';
import { initializeApp } from 'firebase/app';
import {
  Auth,
  ConfirmationResult,
  GithubAuthProvider,
  GoogleAuthProvider,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  User,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { firebaseConfig, isFirebaseConfigured } from './firebase.config';

/**
 * Google, GitHub, email/password and phone (SMS) sign-in via Firebase Authentication.
 * `ready` resolves once Firebase has restored (or ruled out) an existing session,
 * so route guards never make a decision before the real auth state is known.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly auth: Auth | null = isFirebaseConfigured ? getAuth(initializeApp(firebaseConfig)) : null;
  private confirmation: ConfirmationResult | null = null;
  private verifier: RecaptchaVerifier | null = null;
  private readonly _user = signal<User | null>(null);

  readonly configured = isFirebaseConfigured;
  readonly user = this._user.asReadonly();
  readonly email = computed(() => {
    const u = this._user();
    return u?.email ?? u?.displayName ?? u?.phoneNumber ?? '';
  });
  readonly isAuthenticated = computed(() => this._user() !== null);

  readonly ready: Promise<void> = new Promise((resolve) => {
    if (!this.auth) {
      resolve();
      return;
    }
    onAuthStateChanged(this.auth, (u) => {
      this._user.set(u);
      resolve();
    });
  });

  /** Opens the Google popup. Throws a FirebaseError on failure/cancel. */
  async signInWithGoogle(): Promise<void> {
    if (!this.auth) throw new Error('Firebase is not configured. See README.');
    await signInWithPopup(this.auth, new GoogleAuthProvider());
  }

  async signInWithGithub(): Promise<void> {
    if (!this.auth) throw new Error('Firebase is not configured. See README.');
    await signInWithPopup(this.auth, new GithubAuthProvider());
  }

  async signInWithEmail(email: string, password: string): Promise<void> {
    if (!this.auth) throw new Error('Firebase is not configured. See README.');
    await signInWithEmailAndPassword(this.auth, email.trim(), password);
  }

  async registerWithEmail(email: string, password: string): Promise<void> {
    if (!this.auth) throw new Error('Firebase is not configured. See README.');
    await createUserWithEmailAndPassword(this.auth, email.trim(), password);
  }

  /** Texts a 6-digit code. `phone` must be E.164, e.g. +15125550123. */
  async sendPhoneCode(phone: string, recaptchaContainer: HTMLElement): Promise<void> {
    if (!this.auth) throw new Error('Firebase is not configured. See README.');
    this.clearVerifier();
    this.verifier = new RecaptchaVerifier(this.auth, recaptchaContainer, { size: 'invisible' });
    try {
      this.confirmation = await signInWithPhoneNumber(this.auth, phone.trim(), this.verifier);
    } catch (e) {
      this.clearVerifier();
      throw e;
    }
  }

  async confirmPhoneCode(code: string): Promise<void> {
    if (!this.confirmation) throw Object.assign(new Error('No code requested'), { code: 'auth/missing-code' });
    await this.confirmation.confirm(code.trim());
    this.confirmation = null;
    this.clearVerifier();
  }

  cancelPhoneFlow(): void {
    this.confirmation = null;
    this.clearVerifier();
  }

  private clearVerifier(): void {
    this.verifier?.clear();
    this.verifier = null;
  }

  async logout(): Promise<void> {
    if (this.auth) await signOut(this.auth);
    this._user.set(null);
  }
}
