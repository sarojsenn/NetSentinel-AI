export type Severity = 'critical' | 'high' | 'medium' | 'low';
export type AnomalyStatus = 'open' | 'investigating' | 'resolved';

export interface Anomaly {
  id: string;
  title: string;
  severity: Severity;
  status: AnomalyStatus;
  /** Node and link ids, matching the network topology. */
  affected: string[];
  /** ISO 8601. */
  startedAt: string;
  /** ISO 8601, or null while the anomaly is ongoing. */
  endedAt: string | null;
  /** How unusual the detector found this, 0 to 1. */
  score: number;
}

export interface MetricPoint {
  /** ISO 8601. */
  time: string;
  value: number;
  expectedLow: number;
  expectedHigh: number;
}

export interface MetricEvidence {
  id: string;
  label: string;
  unit: string;
  finding: string;
  points: MetricPoint[];
}

export interface LogEvidence {
  id: string;
  /** ISO 8601. */
  time: string;
  source: string;
  level: 'error' | 'warning' | 'info';
  message: string;
}

export interface Evidence {
  metrics: MetricEvidence[];
  logs: LogEvidence[];
}

export interface RootCause {
  id: string;
  title: string;
  /** 0 to 1. Causes for one anomaly add up to at most 1. */
  confidence: number;
  reasoning: string;
  /** Evidence ids that support this cause. */
  supports: string[];
  /** What argues against it, if anything. */
  against: string | null;
}

export interface ExplanationSection {
  heading: string;
  text: string;
  /** Evidence ids this section relies on. */
  evidenceIds: string[];
}

export interface AiExplanation {
  summary: string;
  sections: ExplanationSection[];
  uncertainty: string;
  model: string;
  generatedAt: string;
}

export type ActionStatus = 'suggested' | 'approved' | 'dismissed';

export interface RecommendedAction {
  id: string;
  title: string;
  why: string;
  steps: string[];
  risk: 'Low' | 'Medium' | 'High';
  duration: string;
  status: ActionStatus;
  /** Set when the action can be tried out in the RL simulator first. */
  simulatorScenario: string | null;
}
