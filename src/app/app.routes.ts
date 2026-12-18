import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./login/login').then((m) => m.Login),
  },
  {
    path: 'flight',
    canActivate: [authGuard],
    loadComponent: () => import('./flight-form/flight-form').then((m) => m.FlightForm),
  },
  { path: '', pathMatch: 'full', redirectTo: 'flight' },
  { path: '**', redirectTo: 'flight' },
];
