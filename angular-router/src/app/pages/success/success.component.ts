import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-success',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './success.component.html',
  styleUrl: './success.component.scss',
})
export class SuccessComponent implements OnInit {
  deviceScore: number | null = null;
  deviceFailures: string[] = [];
  rawBody: string | null = null;

  constructor(private readonly router: Router) {}

  ngOnInit(): void {
    const state = window.history.state as {
      deviceScore?: number | null;
      deviceFailures?: string[];
      rawBody?: string | null;
    };

    let score = state?.deviceScore ?? null;
    let failures = state?.deviceFailures ?? [];
    let raw = state?.rawBody ?? null;

    if ((score === null && (!failures || failures.length === 0)) || raw === null) {
      try {
        const cached = sessionStorage.getItem('successMeta');
        if (cached) {
          const parsed = JSON.parse(cached) as {
            deviceScore?: number | null;
            deviceFailures?: string[];
            rawBody?: string | null;
          };
          score = parsed.deviceScore ?? null;
          failures = parsed.deviceFailures ?? [];
          raw = parsed.rawBody ?? null;
        }
      } catch {
        /* ignore storage errors */
      }
    }

    this.deviceScore = score;
    this.deviceFailures = failures ?? [];
    this.rawBody = raw ?? null;
  }
}

