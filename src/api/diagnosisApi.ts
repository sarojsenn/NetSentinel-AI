import type {
  ActionStatus,
  AiExplanation,
  Anomaly,
  Evidence,
  RecommendedAction,
  RootCause,
} from '../types/diagnosis';
import { mockDiagnosisApi } from '../mocks/diagnosisApi.mock';
import { request, USE_MOCKS } from './client';

export interface DiagnosisApi {
  listAnomalies(signal?: AbortSignal): Promise<Anomaly[]>;
  getEvidence(anomalyId: string, signal?: AbortSignal): Promise<Evidence>;
  getRootCauses(anomalyId: string, signal?: AbortSignal): Promise<RootCause[]>;
  getExplanation(anomalyId: string, signal?: AbortSignal): Promise<AiExplanation>;
  getActions(anomalyId: string, signal?: AbortSignal): Promise<RecommendedAction[]>;
  setActionStatus(
    anomalyId: string,
    actionId: string,
    status: ActionStatus,
  ): Promise<RecommendedAction>;
}

const at = (anomalyId: string) => `/diagnosis/anomalies/${encodeURIComponent(anomalyId)}`;

// TODO(backend): confirm these paths and payloads with the API team.
const liveDiagnosisApi: DiagnosisApi = {
  listAnomalies: (signal) => request('/diagnosis/anomalies', { signal }),
  getEvidence: (id, signal) => request(`${at(id)}/evidence`, { signal }),
  getRootCauses: (id, signal) => request(`${at(id)}/root-causes`, { signal }),
  getExplanation: (id, signal) => request(`${at(id)}/explanation`, { signal }),
  getActions: (id, signal) => request(`${at(id)}/actions`, { signal }),
  setActionStatus: (id, actionId, status) =>
    request(`${at(id)}/actions/${encodeURIComponent(actionId)}`, {
      method: 'PATCH',
      body: { status },
    }),
};

export const diagnosisApi: DiagnosisApi = USE_MOCKS ? mockDiagnosisApi : liveDiagnosisApi;
