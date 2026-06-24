import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/verification/verification.component')
      .then(m => m.VerificationComponent)
  },
  { path: '**', redirectTo: '' }
];
