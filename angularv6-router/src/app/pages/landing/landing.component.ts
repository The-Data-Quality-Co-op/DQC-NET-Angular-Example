import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

import { DqcService, DEMO_SURVEY_ID } from '../../services/dqc.service';

@Component({
  selector: 'app-landing',
  templateUrl: './landing.component.html',
  styleUrls: ['./landing.component.css']
})
export class LandingComponent implements OnInit {
  status = 'Initializing...';
  requestId: string | null = null;
  requestIdFetchMs: number | null = null;
  rawBody?: string;

  constructor(private dqcService: DqcService, private router: Router) {}

  ngOnInit() {
    this.startRoutingFlow();
  }

  private async startRoutingFlow() {
    try {
      this.status = 'Requesting DQC requestId...';
      const start = performance.now();
      const requestId = await this.dqcService.getRequestId(DEMO_SURVEY_ID);
      const end = performance.now();

      this.requestIdFetchMs = Math.round(end - start);

      if (!requestId) {
        this.handleBlocked();
        return;
      }

      this.requestId = requestId;
      this.status = 'Evaluating quality...';

      const decision = await this.dqcService
        .routeDecision({ requestId: requestId, surveyId: DEMO_SURVEY_ID })
        .toPromise();

      this.rawBody = decision && decision.rawBody;

      if (decision && decision.action === 'success') {
        this.handleSuccess(
          decision.deviceScore,
          decision.deviceFailures,
          decision.dataTrustScore,
          decision.persona,
          decision.rawBody
        );
        return;
      }

      this.handleBlocked(
        decision ? decision.deviceScore : null,
        decision ? decision.deviceFailures : [],
        decision ? decision.dataTrustScore : null,
        decision ? decision.persona : null,
        decision ? decision.rawBody : null
      );
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Router flow failed', error);
      this.handleBlocked();
    }
  }

  private handleBlocked(
    deviceScore?: number | null,
    deviceFailures?: string[],
    dataTrustScore?: number | null,
    persona?: string | null,
    rawBody?: string
  ) {
    this.status = 'Blocked';

    const meta = {
      deviceScore: deviceScore != null ? deviceScore : null,
      deviceFailures: deviceFailures || [],
      dataTrustScore: dataTrustScore != null ? dataTrustScore : null,
      persona: persona != null ? persona : null,
      rawBody: rawBody != null ? rawBody : null
    };

    try {
      sessionStorage.setItem('blockedMeta', JSON.stringify(meta));
    } catch {
      /* ignore storage errors */
    }

    // Angular 6 Router doesn't support NavigationExtras.state; sessionStorage is the handoff.
    this.router.navigate(['/blocked']);
  }

  private handleSuccess(
    deviceScore?: number | null,
    deviceFailures?: string[],
    dataTrustScore?: number | null,
    persona?: string | null,
    rawBody?: string
  ) {
    const meta = {
      deviceScore: deviceScore != null ? deviceScore : null,
      deviceFailures: deviceFailures || [],
      dataTrustScore: dataTrustScore != null ? dataTrustScore : null,
      persona: persona != null ? persona : null,
      rawBody: rawBody != null ? rawBody : null
    };

    try {
      sessionStorage.setItem('successMeta', JSON.stringify(meta));
    } catch {
      /* ignore storage errors */
    }

    // Angular 6 Router doesn't support NavigationExtras.state; sessionStorage is the handoff.
    this.router.navigate(['/success']);
  }
}


