import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { useId } from 'react';
import type { AsyncState } from '../../hooks/useAsync';
import type { Severity } from '../../types/diagnosis';
import styles from './ui.module.css';

type ButtonVariant = 'primary' | 'secondary' | 'quiet';

export const buttonClass = (variant: ButtonVariant = 'secondary') =>
  `${styles.button} ${variant === 'secondary' ? '' : styles[variant]}`;

export function Button({
  variant = 'secondary',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return <button type="button" {...props} className={buttonClass(variant)} />;
}

export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className={styles.segmented} role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function Section({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: ReactNode;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <section className={styles.section} aria-labelledby={id}>
      <header>
        <h2 id={id}>{title}</h2>
        {intro && <p>{intro}</p>}
      </header>
      {children}
    </section>
  );
}

const severityLabels: Record<Severity, string> = {
  critical: 'Critical',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

/** Each severity has its own shape as well as its own colour. */
export function SeverityMark({ severity, size = 14 }: { severity: Severity; size?: number }) {
  const shapes: Record<Severity, ReactNode> = {
    critical: <path d="M4.5 0h7L16 4.5v7L11.5 16h-7L0 11.5v-7z" />,
    high: <path d="M8 1l8 14H0z" />,
    medium: <path d="M8 0l8 8-8 8-8-8z" />,
    low: <circle cx="8" cy="8" r="6.5" />,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill={`var(--${severity})`} aria-hidden="true">
      {shapes[severity]}
    </svg>
  );
}

export function SeverityLabel({ severity }: { severity: Severity }) {
  return (
    <span className={styles.severity}>
      <SeverityMark severity={severity} />
      {severityLabels[severity]}
    </span>
  );
}

export function SelectField({
  label,
  hint,
  value,
  options,
  onChange,
}: {
  label: string;
  hint?: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  const id = useId();
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {hint && <small>{hint}</small>}
    </div>
  );
}

export function RangeField({
  label,
  hint,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  hint?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  const id = useId();
  return (
    <div className={styles.field}>
      <div className={styles.labelRow}>
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id}>{value.toLocaleString('en-US')}</output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      {hint && <small>{hint}</small>}
    </div>
  );
}

export function ErrorMessage({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className={styles.message} role="alert">
      <p>{message}</p>
      {onRetry && <Button onClick={onRetry}>Try again</Button>}
    </div>
  );
}

export function Loading({ label }: { label: string }) {
  return (
    <div className={styles.loading} role="status">
      <span className="visually-hidden">{label}</span>
      <i />
      <i />
      <i />
    </div>
  );
}

/** Shows the loading, error or ready state of one request. */
export function Async<T>({
  state,
  label,
  children,
}: {
  state: Pick<AsyncState<T>, 'data' | 'error' | 'reload'>;
  label: string;
  children: (data: T) => ReactNode;
}) {
  if (state.error) return <ErrorMessage message={state.error} onRetry={state.reload} />;
  if (state.data === undefined) return <Loading label={label} />;
  return <>{children(state.data)}</>;
}

export { styles as uiStyles };
