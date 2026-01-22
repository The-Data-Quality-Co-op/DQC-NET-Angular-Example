import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { DEMO_SURVEY_ID, DqcService } from '../../services/dqc.service';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './landing.component.html',
  styleUrl: './landing.component.scss',
})
export class LandingComponent implements OnInit {
  status = 'Initializing...';
  requestId: string | null = null;
  requestIdFetchMs: number | null = null;
  rawBody?: string;

  constructor(
    private readonly dqcService: DqcService,
    private readonly router: Router
  ) {}

  async ngOnInit() {
    await this.startRoutingFlow();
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
      const decision = await firstValueFrom(
        this.dqcService.routeDecision({
          requestId,
          surveyId: DEMO_SURVEY_ID,
        })
      );

      this.rawBody = decision.rawBody;

      if (decision.action === 'success') {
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
        decision.deviceScore,
        decision.deviceFailures,
        decision.dataTrustScore,
        decision.persona,
        decision.rawBody
      );
    } catch (error) {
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
      deviceScore: deviceScore ?? null,
      deviceFailures: deviceFailures ?? [],
      dataTrustScore: dataTrustScore ?? null,
      persona: persona ?? null,
      rawBody: rawBody ?? null,
    };

    try {
      sessionStorage.setItem('blockedMeta', JSON.stringify(meta));
    } catch {
      /* ignore storage errors */
    }

    this.router.navigate(['/blocked'], {
      state: meta,
    });
  }

  private handleSuccess(
    deviceScore?: number | null,
    deviceFailures?: string[],
    dataTrustScore?: number | null,
    persona?: string | null,
    rawBody?: string
  ) {
    const meta = {
      deviceScore: deviceScore ?? null,
      deviceFailures: deviceFailures ?? [],
      dataTrustScore: dataTrustScore ?? null,
      persona: persona ?? null,
      rawBody: rawBody ?? null,
    };

    try {
      sessionStorage.setItem('successMeta', JSON.stringify(meta));
    } catch {
      /* ignore storage errors */
    }

    this.router.navigate(['/success'], { state: meta });
  }
}

