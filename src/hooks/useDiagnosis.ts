import { useState } from 'react';
import { diagnosisApi } from '../api/diagnosisApi';
import type { ActionStatus, RecommendedAction } from '../types/diagnosis';
import { errorMessage, useAsync } from './useAsync';

export const useAnomalies = () => useAsync('anomalies', (signal) => diagnosisApi.listAnomalies(signal));

/** Each part loads separately, so a slow AI explanation never holds back the evidence. */
export function useDiagnosis(anomalyId: string) {
  return {
    evidence: useAsync(anomalyId, (signal) => diagnosisApi.getEvidence(anomalyId, signal)),
    rootCauses: useAsync(anomalyId, (signal) => diagnosisApi.getRootCauses(anomalyId, signal)),
    explanation: useAsync(anomalyId, (signal) => diagnosisApi.getExplanation(anomalyId, signal)),
  };
}

export function useActions(anomalyId: string) {
  const loaded = useAsync(anomalyId, (signal) => diagnosisApi.getActions(anomalyId, signal));
  const [updates, setUpdates] = useState<Record<string, RecommendedAction>>({});
  const [saving, setSaving] = useState<string>();
  const [saveError, setSaveError] = useState<string>();

  const setStatus = async (actionId: string, status: ActionStatus) => {
    setSaving(actionId);
    setSaveError(undefined);
    try {
      const updated = await diagnosisApi.setActionStatus(anomalyId, actionId, status);
      setUpdates((all) => ({ ...all, [updated.id]: updated }));
    } catch (error) {
      setSaveError(errorMessage(error));
    } finally {
      setSaving(undefined);
    }
  };

  return {
    ...loaded,
    data: loaded.data?.map((action) => updates[action.id] ?? action),
    saving,
    saveError,
    setStatus,
  };
}
