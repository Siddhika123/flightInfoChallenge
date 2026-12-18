import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, throwError } from 'rxjs';

export interface FlightInfoPayload {
  airline: string;
  arrivalDate: string;
  arrivalTime: string;
  flightNumber: string;
  numOfGuests: number;
  comments?: string;
}

export const FLIGHT_API = {
  url: 'https://us-central1-crm-sdk.cloudfunctions.net/flightInfoChallenge',
  token:
    'WW91IG11c3QgYmUgdGhlIGN1cmlvdXMgdHlwZS4gIEJyaW5nIHRoaXMgdXAgYXQgdGhlIGludGVydmlldyBmb3IgYm9udXMgcG9pbnRzICEh',
  candidate: 'Siddhika',
} as const;

/** Error shown to the user; `message` is always safe to render. */
export class FlightApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

@Injectable({ providedIn: 'root' })
export class FlightApiService {
  private readonly http = inject(HttpClient);

  submit(payload: FlightInfoPayload): Observable<void> {
    const headers = new HttpHeaders({
      token: FLIGHT_API.token,
      candidate: FLIGHT_API.candidate,
    });

    return this.http.post(FLIGHT_API.url, payload, { headers, responseType: 'text' }).pipe(
      map(() => undefined),
      catchError((err: unknown) => throwError(() => this.toApiError(err))),
    );
  }

  private toApiError(err: unknown): FlightApiError {
    if (err instanceof HttpErrorResponse) {
      if (err.status === 0) {
        return new FlightApiError(
          'Could not reach the server. Check your connection and try again.',
          0,
        );
      }
      const detail = typeof err.error === 'string' ? err.error.trim() : '';
      const suffix = detail && detail.length < 200 ? `: ${detail}` : '';
      return new FlightApiError(`The server rejected the request (HTTP ${err.status})${suffix}`, err.status);
    }
    return new FlightApiError('Something went wrong. Please try again.', -1);
  }
}
