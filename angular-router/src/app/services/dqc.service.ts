import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

interface DQCToolboxModule {
  DQCToolBox: {
    getIdentityRequestId: (surveyId: string) => Promise<{ requestId: string }>;
  };
}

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

const TOOLBOX_ENDPOINT = '/api/toolbox';
export const DEMO_SURVEY_ID = 'ROUTER_DEMO';

@Injectable({
  providedIn: 'root',
})
export class DqcService {
  private toolboxPromise: Promise<DQCToolboxModule> | null = null;

  constructor(private readonly http: HttpClient) {}

  private async loadToolbox(): Promise<DQCToolboxModule> {
    if (this.toolboxPromise) {
      return this.toolboxPromise;
    }
    if (typeof window === 'undefined') {
      throw new Error('DQC toolbox must run in the browser');
    }

    const cacheBuster = Date.now();
    this.toolboxPromise = import(
      /* webpackIgnore: true */ `${TOOLBOX_ENDPOINT}?_=${cacheBuster}`
    ).then((mod: unknown) => {
      if (!mod || typeof mod !== 'object' || !('DQCToolBox' in mod)) {
        throw new Error('DQCToolBox not found in module');
      }
      return mod as DQCToolboxModule;
    });

    return this.toolboxPromise;
  }

  async getRequestId(surveyId: string): Promise<string | null> {
    try {
      const toolbox = await this.loadToolbox();
      const { requestId } = await toolbox.DQCToolBox.getIdentityRequestId(
        surveyId
      );
      return requestId ?? null;
    } catch (error) {
      console.error('Failed to get DQC requestId', error);
      return null;
    }
  }

  routeDecision(input: { requestId: string; surveyId: string }) {
    return this.http.post<RouteDecision>('/api/route', input);
  }
}

