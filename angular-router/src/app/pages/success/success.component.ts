import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

import { DqcTrustComponent } from '../../components/dqc-trust/dqc-trust.component';

@Component({
  selector: 'app-success',
  standalone: true,
  imports: [CommonModule, DqcTrustComponent],
  templateUrl: './success.component.html',
  styleUrl: './success.component.scss',
})
export class SuccessComponent implements OnInit {
  deviceScore: number | null = null;
  deviceFailures: string[] = [];
  dataTrustScore: number | null = null;
  persona: string | null = null;
  rawBody: string | null = null;

  constructor(private readonly router: Router) {}

  ngOnInit(): void {
    const state = window.history.state as {
      deviceScore?: number | null;
      deviceFailures?: string[];
      dataTrustScore?: number | null;
      persona?: string | null;
      rawBody?: string | null;
    };

    let score = state?.deviceScore ?? null;
    let failures = state?.deviceFailures ?? [];
    let trust = state?.dataTrustScore ?? null;
    let persona = state?.persona ?? null;
    let raw = state?.rawBody ?? null;

    if ((score === null && (!failures || failures.length === 0)) || raw === null) {
      try {
        const cached = sessionStorage.getItem('successMeta');
        if (cached) {
          const parsed = JSON.parse(cached) as {
            deviceScore?: number | null;
            deviceFailures?: string[];
            dataTrustScore?: number | null;
            persona?: string | null;
            rawBody?: string | null;
          };
          score = parsed.deviceScore ?? null;
          failures = parsed.deviceFailures ?? [];
          trust = parsed.dataTrustScore ?? null;
          persona = parsed.persona ?? null;
          raw = parsed.rawBody ?? null;
        }
      } catch {
        /* ignore storage errors */
      }
    }

    this.deviceScore = score;
    this.deviceFailures = failures ?? [];
    this.dataTrustScore = trust;
    this.persona = persona;
    this.rawBody = raw ?? null;
  }
}

