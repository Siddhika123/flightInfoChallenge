import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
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
  'auth/invalid-phone-number': 'Enter the number in international format, e.g. +15125550123.',
  'auth/invalid-verification-code': 'That code is incorrect.',
  'auth/code-expired': 'That code has expired. Request a new one.',
  'auth/missing-code': 'Request a code first.',
  'auth/quota-exceeded': 'SMS limit reached. Try again later or use another sign-in method.',
  'auth/captcha-check-failed': 'Verification failed. Please try again.',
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
  protected readonly method = signal<'email' | 'phone'>('email');
  protected readonly codeSent = signal(false);
  private readonly recaptcha = viewChild<ElementRef<HTMLElement>>('recaptcha');

  protected readonly phoneForm = this.fb.nonNullable.group({
    phone: ['', [Validators.required, Validators.pattern(/^\+[1-9]\d{7,14}$/)]],
    code: [''],
  });

  protected readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  protected setMethod(m: 'email' | 'phone'): void {
    this.method.set(m);
    this.error.set(null);
    this.resetPhone();
  }

  protected resetPhone(): void {
    this.auth.cancelPhoneFlow();
    this.codeSent.set(false);
    this.phoneForm.controls.code.reset('');
  }

  protected async submitPhone(): Promise<void> {
    const { phone, code } = this.phoneForm.getRawValue();
    if (!this.codeSent()) {
      if (this.phoneForm.controls.phone.invalid) {
        this.phoneForm.controls.phone.markAsTouched();
        return;
      }
      const host = this.recaptcha()?.nativeElement;
      if (!host) return;
      this.error.set(null);
      this.busy.set(true);
      try {
        await this.auth.sendPhoneCode(phone, host);
        this.codeSent.set(true);
      } catch (e) {
        this.error.set(MESSAGES[(e as { code?: string }).code ?? ''] ?? 'Could not send the code. Please try again.');
      } finally {
        this.busy.set(false);
      }
      return;
    }
    if (!/^\d{6}$/.test(code.trim())) {
      this.error.set('Enter the 6-digit code.');
      return;
    }
    await this.run(() => this.auth.confirmPhoneCode(code));
  }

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
