import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly configured = this.auth.configured;
  protected readonly error = signal<string | null>(null);
  protected readonly busy = signal(false);

  protected async signInWithGoogle(): Promise<void> {
    this.error.set(null);
    this.busy.set(true);
    try {
      await this.auth.signInWithGoogle();
      await this.router.navigateByUrl('/flight');
    } catch (e) {
      const code = (e as { code?: string }).code;
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        this.error.set('Sign-in was cancelled.');
      } else if (code === 'auth/popup-blocked') {
        this.error.set('Your browser blocked the sign-in popup. Allow popups and try again.');
      } else if (code === 'auth/unauthorized-domain') {
        this.error.set('This domain is not authorized in Firebase Auth settings.');
      } else {
        this.error.set('Sign-in failed. Please try again.');
      }
    } finally {
      this.busy.set(false);
    }
  }
}
