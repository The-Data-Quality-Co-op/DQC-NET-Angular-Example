import { Routes } from '@angular/router';

import { BlockedComponent } from './pages/blocked/blocked.component';
import { LandingComponent } from './pages/landing/landing.component';
import { SuccessComponent } from './pages/success/success.component';

export const routes: Routes = [
  {
    path: '',
    component: LandingComponent,
  },
  {
    path: 'blocked',
    component: BlockedComponent,
  },
  {
    path: 'success',
    component: SuccessComponent,
  },
  {
    path: '**',
    redirectTo: '',
  },
];
