import type { DiagnosisApi } from '../api/diagnosisApi';
import type { ActionStatus } from '../types/diagnosis';
import { sampleDiagnoses } from './anomalies';
import { respond } from './respond';

const savedStatuses = new Map<string, ActionStatus>();

function find(anomalyId: string) {
  const match = sampleDiagnoses.find(({ anomaly }) => anomaly.id === anomalyId);
  if (!match) throw new Error(`There is no anomaly called "${anomalyId}".`);
  return match;
}

const actionsFor = (anomalyId: string) =>
  find(anomalyId).actions.map((action) => ({
    ...action,
    status: savedStatuses.get(`${anomalyId}/${action.id}`) ?? action.status,
  }));

export const mockDiagnosisApi: DiagnosisApi = {
  listAnomalies: (signal) => respond(() => sampleDiagnoses.map(({ anomaly }) => anomaly), 200, signal),
  getEvidence: (id, signal) => respond(() => find(id).evidence, 200, signal),
  getRootCauses: (id, signal) => respond(() => find(id).rootCauses, 300, signal),
  getExplanation: (id, signal) => respond(() => find(id).explanation, 450, signal),
  getActions: (id, signal) => respond(() => actionsFor(id), 300, signal),
  setActionStatus: (id, actionId, status) =>
    respond(() => {
      savedStatuses.set(`${id}/${actionId}`, status);
      const action = actionsFor(id).find((item) => item.id === actionId);
      if (!action) throw new Error('That action was not found.');
      return action;
    }, 200),
};
