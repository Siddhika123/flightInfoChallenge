import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { FlightApiService, FlightInfoPayload } from '../core/flight-api.service';

type Status = 'idle' | 'submitting' | 'success' | 'error';

@Component({
  selector: 'app-flight-form',
  imports: [ReactiveFormsModule],
  templateUrl: './flight-form.html',
  styleUrl: './flight-form.scss',
})
export class FlightForm {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(FlightApiService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly user = this.auth.email;
  protected readonly status = signal<Status>('idle');
  protected readonly errorMessage = signal('');
  protected readonly submitted = signal<FlightInfoPayload | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    airline: ['', [Validators.required, Validators.maxLength(80)]],
    flightNumber: ['', [Validators.required, Validators.pattern(/^[A-Za-z0-9][A-Za-z0-9 -]{1,9}$/)]],
    arrivalDate: ['', [Validators.required]],
    arrivalTime: ['', [Validators.required]],
    numOfGuests: [1, [Validators.required, Validators.min(1), Validators.max(20), Validators.pattern(/^\d+$/)]],
    comments: ['', [Validators.maxLength(500)]],
  });

  protected invalid(name: keyof typeof this.form.controls): boolean {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || c.dirty);
  }

  protected submit(): void {
    if (this.status() === 'submitting') return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();
    const comments = v.comments.trim();
    const payload: FlightInfoPayload = {
      airline: v.airline.trim(),
      arrivalDate: v.arrivalDate,
      arrivalTime: v.arrivalTime,
      flightNumber: v.flightNumber.trim().toUpperCase(),
      numOfGuests: Number(v.numOfGuests),
      ...(comments ? { comments } : {}),
    };

    this.status.set('submitting');
    this.errorMessage.set('');
    this.api.submit(payload).subscribe({
      next: () => {
        this.submitted.set(payload);
        this.status.set('success');
      },
      error: (err: Error) => {
        this.errorMessage.set(err.message);
        this.status.set('error');
      },
    });
  }

  protected reset(): void {
    this.form.reset({ numOfGuests: 1 });
    this.submitted.set(null);
    this.errorMessage.set('');
    this.status.set('idle');
  }

  protected async signOut(): Promise<void> {
    await this.auth.logout();
    await this.router.navigateByUrl('/login');
  }
}
