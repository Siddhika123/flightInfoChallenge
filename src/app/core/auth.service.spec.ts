import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let auth: AuthService;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({});
    auth = TestBed.inject(AuthService);
  });

  it('rejects bad credentials', async () => {
    expect(await auth.login('demo@flightinfo.dev', 'wrong')).toBe(false);
    expect(auth.isAuthenticated()).toBe(false);
  });

  it('accepts the demo account and logs out', async () => {
    expect(await auth.login('Demo@FlightInfo.dev', 'Flight2026!')).toBe(true);
    expect(auth.isAuthenticated()).toBe(true);
    auth.logout();
    expect(auth.isAuthenticated()).toBe(false);
  });
});
