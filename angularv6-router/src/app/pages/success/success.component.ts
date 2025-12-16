import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-success',
  templateUrl: './success.component.html',
  styleUrls: ['./success.component.css']
})
export class SuccessComponent implements OnInit {
  deviceScore: number | null = null;
  deviceFailures: string[] = [];
  rawBody: string | null = null;

  ngOnInit() {
    const state: any = (window as any).history && (window as any).history.state;

    let score = state && state.deviceScore != null ? state.deviceScore : null;
    let failures = state && state.deviceFailures ? state.deviceFailures : [];
    let raw = state && state.rawBody != null ? state.rawBody : null;

    if ((score === null && (!failures || failures.length === 0)) || raw === null) {
      try {
        const cached = sessionStorage.getItem('successMeta');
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


