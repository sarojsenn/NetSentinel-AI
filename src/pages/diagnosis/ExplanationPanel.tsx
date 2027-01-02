import { useState } from 'react';
import { Button } from '../../components/ui';
import type { AiExplanation, Evidence } from '../../types/diagnosis';
import styles from './diagnosis.module.css';
import { EvidenceChips } from './EvidenceChips';
import { clock } from './format';

export function ExplanationPanel({ explanation, evidence }: { explanation: AiExplanation; evidence?: Evidence }) {
  const [copied, setCopied] = useState<'yes' | 'failed'>();
  const copy = async () => {
    const text = [
      explanation.summary,
      ...explanation.sections.map((section) => `${section.heading}\n${section.text}`),
      `What is still uncertain\n${explanation.uncertainty}`,
    ].join('\n\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied('yes');
    } catch {
      setCopied('failed');
    }
  };

  return (
    <div>
      <p className={styles.summary}>{explanation.summary}</p>
      {explanation.sections.map((section) => (
        <section key={section.heading}>
          <h3>{section.heading}</h3>
          <p className={styles.text}>{section.text}</p>
          <EvidenceChips ids={section.evidenceIds} evidence={evidence} />
        </section>
      ))}
      <p className={styles.unsure}><b>What is still uncertain.</b> {explanation.uncertainty}</p>
      <div className={styles.source}>
        <span>Written by {explanation.model} at {clock(explanation.generatedAt)}. Check it against the evidence before acting.</span>
        <Button variant="quiet" onClick={copy}>Copy explanation</Button>
        <span role="status">
          {copied === 'yes' && 'Copied'}
          {copied === 'failed' && 'Your browser blocked copying. Select the text instead.'}
        </span>
      </div>
    </div>
  );
}
