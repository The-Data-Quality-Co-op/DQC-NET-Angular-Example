import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';

import { LandingComponent } from './pages/landing/landing.component';
import { BlockedComponent } from './pages/blocked/blocked.component';
import { SuccessComponent } from './pages/success/success.component';
import { DqcService } from './services/dqc.service';
import { DqcTrustComponent } from './components/dqc-trust/dqc-trust.component';

@NgModule({
  declarations: [AppComponent, LandingComponent, BlockedComponent, SuccessComponent, DqcTrustComponent],
  imports: [BrowserModule, HttpClientModule, AppRoutingModule],
  providers: [DqcService],
  bootstrap: [AppComponent]
})
export class AppModule {}


