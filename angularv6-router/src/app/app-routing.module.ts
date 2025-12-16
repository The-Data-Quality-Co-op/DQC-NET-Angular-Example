import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { LandingComponent } from './pages/landing/landing.component';
import { BlockedComponent } from './pages/blocked/blocked.component';
import { SuccessComponent } from './pages/success/success.component';

const routes: Routes = [
  { path: '', component: LandingComponent },
  { path: 'blocked', component: BlockedComponent },
  { path: 'success', component: SuccessComponent },
  { path: '**', redirectTo: '' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}


