import { describe, expect, it } from 'vitest';
import { sampleDiagnoses } from './anomalies';
import { sampleTopology } from './network';

const networkIds = new Set([...sampleTopology.nodes, ...sampleTopology.links].map(({ id }) => id));

describe.each(sampleDiagnoses.map((d) => [d.anomaly.id, d] as const))('%s', (_, diagnosis) => {
  const { anomaly, evidence, rootCauses, explanation } = diagnosis;
  const evidenceIds = new Set([...evidence.metrics, ...evidence.logs].map(({ id }) => id));

  it('only refers to nodes and links that exist', () => {
    expect(anomaly.affected.filter((id) => !networkIds.has(id))).toEqual([]);
  });

  it('only cites evidence that exists', () => {
    const cited = [
      ...rootCauses.flatMap(({ supports }) => supports),
      ...explanation.sections.flatMap((section) => section.evidenceIds),
    ];
    expect(cited.filter((id) => !evidenceIds.has(id))).toEqual([]);
  });

  it('has confidences that add up to at most 1', () => {
    expect(rootCauses.reduce((sum, { confidence }) => sum + confidence, 0)).toBeLessThanOrEqual(1);
  });

  it('shows metrics inside the expected range before the anomaly and outside it during', () => {
    for (const { points } of evidence.metrics) {
      const outside = (p: (typeof points)[number]) => p.value > p.expectedHigh + 1 || p.value < p.expectedLow - 1;
      const before = points.filter(({ time }) => time < anomaly.startedAt);
      expect(before.filter(outside)).toHaveLength(0);
      expect(points.filter((p) => p.time >= anomaly.startedAt).some(outside)).toBe(true);
    }
  });
});
