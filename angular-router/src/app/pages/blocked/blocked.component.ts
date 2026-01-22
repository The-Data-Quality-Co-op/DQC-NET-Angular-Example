import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

import { DqcTrustComponent } from '../../components/dqc-trust/dqc-trust.component';

@Component({
  selector: 'app-blocked',
  standalone: true,
  imports: [CommonModule, DqcTrustComponent],
  templateUrl: './blocked.component.html',
  styleUrl: './blocked.component.scss',
})
export class BlockedComponent implements OnInit {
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

    // Fallback to sessionStorage if navigation state is missing (e.g., refresh)
    if ((score === null && (!failures || failures.length === 0)) || raw === null) {
      try {
        const cached = sessionStorage.getItem('blockedMeta');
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

