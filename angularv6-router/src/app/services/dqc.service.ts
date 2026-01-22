import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export type RouteDecision =
  | {
      action: 'success';
      deviceScore?: number;
      deviceFailures?: string[];
      dataTrustScore?: number;
      persona?: string;
      rawBody?: string;
    }
  | {
      action: 'blocked';
      deviceScore?: number;
      deviceFailures?: string[];
      dataTrustScore?: number;
      persona?: string;
      rawBody?: string;
    };

export const DEMO_SURVEY_ID = 'ROUTER_DEMO';

@Injectable()
export class DqcService {
  private toolboxReady: Promise<any> | null = null;

  constructor(private http: HttpClient) {}

  private ensureToolbox(): Promise<any> {
    if (this.toolboxReady) {
      return this.toolboxReady;
    }

    this.toolboxReady = new Promise((resolve, reject) => {
      const start = Date.now();
      const timeoutMs = 8000;

      const tick = () => {
        const toolbox = (window as any).DQCToolBox;
        if (toolbox && typeof toolbox.getIdentityRequestId === 'function') {
          resolve(toolbox);
          return;
        }

        if (Date.now() - start > timeoutMs) {
          reject(
            new Error(
              'DQCToolBox not found on window. Ensure /api/toolbox-legacy.js is loaded in index.html.'
            )
          );
          return;
        }

        setTimeout(tick, 25);
      };

      tick();
    });

    return this.toolboxReady;
  }

  async getRequestId(surveyId: string): Promise<string | null> {
    try {
      const toolbox = await this.ensureToolbox();
      const result = await toolbox.getIdentityRequestId(surveyId);
      return result && result.requestId ? result.requestId : null;
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Failed to get DQC requestId', error);
      return null;
    }
  }

  routeDecision(input: { requestId: string; surveyId: string }): Observable<RouteDecision> {
    return this.http.post<RouteDecision>('/api/route', input);
  }
}


