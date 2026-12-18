import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { FLIGHT_API, FlightApiError, FlightApiService, FlightInfoPayload } from './flight-api.service';

describe('FlightApiService', () => {
  let api: FlightApiService;
  let http: HttpTestingController;

  const payload: FlightInfoPayload = {
    airline: 'Delta',
    arrivalDate: '2026-12-25',
    arrivalTime: '14:30',
    flightNumber: 'DL123',
    numOfGuests: 2,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    api = TestBed.inject(FlightApiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('POSTs the payload with token and candidate headers', () => {
    let done = false;
    api.submit(payload).subscribe(() => (done = true));
    const req = http.expectOne(FLIGHT_API.url);
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.get('token')).toBe(FLIGHT_API.token);
    expect(req.request.headers.get('candidate')).toBe(FLIGHT_API.candidate);
    expect(req.request.body).toEqual(payload);
    req.flush('ok');
    expect(done).toBe(true);
  });

  it('maps HTTP failures to a FlightApiError', () => {
    let err: unknown;
    api.submit(payload).subscribe({ error: (e) => (err = e) });
    http.expectOne(FLIGHT_API.url).flush('missing property', { status: 400, statusText: 'Bad Request' });
    expect(err).toBeInstanceOf(FlightApiError);
    expect((err as FlightApiError).status).toBe(400);
  });
});
