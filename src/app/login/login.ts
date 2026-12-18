import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../core/auth.service';

const MESSAGES: Record<string, string> = {
  'auth/invalid-credential': 'Incorrect email or password.',
  'auth/invalid-email': 'Enter a valid email address.',
  'auth/user-disabled': 'This account has been disabled.',
  'auth/too-many-requests': 'Too many attempts. Try again later.',
  'auth/email-already-in-use': 'An account with this email already exists. Sign in instead.',
  'auth/weak-password': 'Password must be at least 6 characters.',
  'auth/operation-not-allowed': 'This sign-in method is not enabled in Firebase.',
  'auth/popup-closed-by-user': 'Sign-in was cancelled.',
  'auth/cancelled-popup-request': 'Sign-in was cancelled.',
  'auth/popup-blocked': 'Your browser blocked the sign-in popup. Allow popups and try again.',
  'auth/unauthorized-domain': 'This domain is not authorized in Firebase Auth settings.',
  'auth/account-exists-with-different-credential':
    'An account already exists with this email using a different sign-in method. Use that method instead.',
  'auth/network-request-failed': 'Network error. Check your connection and try again.',
};

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly configured = this.auth.configured;
  protected readonly error = signal<string | null>(null);
  protected readonly busy = signal(false);
  protected readonly registering = signal(false);

  protected readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  protected toggleMode(): void {
    this.registering.update((v) => !v);
    this.error.set(null);
  }

  protected signInWithGithub(): Promise<void> {
    return this.run(() => this.auth.signInWithGithub());
  }

  protected signInWithGoogle(): Promise<void> {
    return this.run(() => this.auth.signInWithGoogle());
  }

  protected submit(): Promise<void> | void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { email, password } = this.form.getRawValue();
    return this.run(() =>
      this.registering() ? this.auth.registerWithEmail(email, password) : this.auth.signInWithEmail(email, password),
    );
  }

  private async run(action: () => Promise<void>): Promise<void> {
    this.error.set(null);
    this.busy.set(true);
    try {
      await action();
      await this.router.navigateByUrl('/flight');
    } catch (e) {
      const code = (e as { code?: string }).code ?? '';
      this.error.set(MESSAGES[code] ?? 'Sign-in failed. Please try again.');
    } finally {
      this.busy.set(false);
    }
  }
}
