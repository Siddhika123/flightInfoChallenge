import { TestBed } from '@angular/core/testing';
import { Router, UrlTree, provideRouter } from '@angular/router';
import { signal } from '@angular/core';
import { AuthService } from './auth.service';
import { authGuard, guestGuard } from './auth.guard';

describe('route guards', () => {
  const authed = signal(false);

  beforeEach(() => {
    authed.set(false);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { ready: Promise.resolve(), isAuthenticated: authed } },
      ],
    });
  });

  const run = (guard: typeof authGuard) =>
    TestBed.runInInjectionContext(() => guard({} as never, {} as never)) as Promise<boolean | UrlTree>;

  it('authGuard redirects anonymous users to /login', async () => {
    const result = await run(authGuard);
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/login');
  });

  it('authGuard allows signed-in users', async () => {
    authed.set(true);
    expect(await run(authGuard)).toBe(true);
  });

  it('guestGuard sends signed-in users to /flight', async () => {
    authed.set(true);
    const result = await run(guestGuard);
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/flight');
  });
});
