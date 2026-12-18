import { Injectable, computed, signal } from '@angular/core';
import { initializeApp } from 'firebase/app';
import {
  Auth,
  GithubAuthProvider,
  GoogleAuthProvider,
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
 * Google, GitHub and email/password sign-in via Firebase Authentication.
 * `ready` resolves once Firebase has restored (or ruled out) an existing session,
 * so route guards never make a decision before the real auth state is known.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly auth: Auth | null = isFirebaseConfigured ? getAuth(initializeApp(firebaseConfig)) : null;
  private readonly _user = signal<User | null>(null);

  readonly configured = isFirebaseConfigured;
  readonly user = this._user.asReadonly();
  readonly email = computed(() => {
    const u = this._user();
    return u?.email ?? u?.displayName ?? '';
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

  async logout(): Promise<void> {
    if (this.auth) await signOut(this.auth);
    this._user.set(null);
  }
}
