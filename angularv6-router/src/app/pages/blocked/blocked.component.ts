import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-blocked',
  templateUrl: './blocked.component.html',
  styleUrls: ['./blocked.component.css']
})
export class BlockedComponent implements OnInit {
  deviceScore: number | null = null;
  deviceFailures: string[] = [];
  rawBody: string | null = null;

  ngOnInit() {
    const state: any = (window as any).history && (window as any).history.state;

    let score = state && state.deviceScore != null ? state.deviceScore : null;
    let failures = state && state.deviceFailures ? state.deviceFailures : [];
    let raw = state && state.rawBody != null ? state.rawBody : null;

    // Fallback to sessionStorage if navigation state is missing (e.g., refresh)
    if ((score === null && (!failures || failures.length === 0)) || raw === null) {
      try {
        const cached = sessionStorage.getItem('blockedMeta');
        if (cached) {
          const parsed = JSON.parse(cached);
          score = parsed.deviceScore != null ? parsed.deviceScore : null;
          failures = parsed.deviceFailures || [];
          raw = parsed.rawBody != null ? parsed.rawBody : null;
        }
      } catch {
        /* ignore storage errors */
      }
    }

    this.deviceScore = score;
    this.deviceFailures = failures || [];
    this.rawBody = raw != null ? raw : null;
  }
}


