import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-blocked',
  templateUrl: './blocked.component.html',
  styleUrls: ['./blocked.component.css']
})
export class BlockedComponent implements OnInit {
  deviceScore: number | null = null;
  deviceFailures: string[] = [];
  dataTrustScore: number | null = null;
  persona: string | null = null;
  rawBody: string | null = null;

  ngOnInit() {
    const state: any = (window as any).history && (window as any).history.state;

    let score = state && state.deviceScore != null ? state.deviceScore : null;
    let failures = state && state.deviceFailures ? state.deviceFailures : [];
    let trust = state && state.dataTrustScore != null ? state.dataTrustScore : null;
    let persona = state && state.persona != null ? state.persona : null;
    let raw = state && state.rawBody != null ? state.rawBody : null;

    // Fallback to sessionStorage if navigation state is missing (e.g., refresh)
    if ((score === null && (!failures || failures.length === 0)) || raw === null) {
      try {
        const cached = sessionStorage.getItem('blockedMeta');
        if (cached) {
          const parsed = JSON.parse(cached);
          score = parsed.deviceScore != null ? parsed.deviceScore : null;
          failures = parsed.deviceFailures || [];
          trust = parsed.dataTrustScore != null ? parsed.dataTrustScore : null;
          persona = parsed.persona != null ? parsed.persona : null;
          raw = parsed.rawBody != null ? parsed.rawBody : null;
        }
      } catch {
        /* ignore storage errors */
      }
    }

    this.deviceScore = score;
    this.deviceFailures = failures || [];
    this.dataTrustScore = trust;
    this.persona = persona;
    this.rawBody = raw != null ? raw : null;
  }
}


