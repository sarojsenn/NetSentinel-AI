import { useId, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { useWidth } from '../../hooks/useWidth';
import styles from './charts.module.css';
import { niceTicks } from './scale';

export interface LineSeries {
  label: string;
  color: string;
  values: number[];
  /** Drawn thin and pale, for raw data behind a smoothed line. */
  faint?: boolean;
}

interface Props {
  title: string;
  x: number[];
  series: LineSeries[];
  formatX: (x: number) => string;
  formatY: (y: number) => string;
  xTicks?: number[];
  /** Shaded range that counts as usual. */
  band?: { label: string; low: number[]; high: number[] };
  /** Period to mark along the x axis. */
  marked?: { from: number; to: number; label: string };
  reference?: { label: string; value: number };
  includeZero?: boolean;
  height?: number;
  xLabel: string;
  /** Keep every nth row in the data table. */
  tableEvery?: number;
}

const TOP = 22;
const BOTTOM = 28;

export function LineChart({
  title, x, series, formatX, formatY, xTicks, band, marked, reference,
  includeZero = true, height = 220, xLabel, tableEvery = 1,
}: Props) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number>();
  const clip = useId();

  const all = [
    ...series.flatMap(({ values }) => values),
    ...(band ? [...band.low, ...band.high] : []),
    ...(reference ? [reference.value] : []),
    ...(includeZero ? [0] : []),
  ];
  const ticks = niceTicks(Math.min(...all), Math.max(...all), 4);
  const yMin = ticks[0];
  const yMax = ticks[ticks.length - 1];
  const left = Math.max(...ticks.map((tick) => formatY(tick).length)) * 7.5 + 10;
  const right = width - 8;
  const xMin = x[0];
  const xMax = x[x.length - 1];
  const sx = (value: number) => left + ((value - xMin) / (xMax - xMin || 1)) * (right - left);
  const sy = (value: number) => TOP + (1 - (value - yMin) / (yMax - yMin || 1)) * (height - TOP - BOTTOM);
  const line = (values: number[]) =>
    values.map((value, i) => `${i ? 'L' : 'M'}${sx(x[i]).toFixed(1)} ${sy(value).toFixed(1)}`).join('');

  const pointAt = (event: PointerEvent<SVGSVGElement>) => {
    const px = event.clientX - event.currentTarget.getBoundingClientRect().left;
    const target = xMin + ((px - left) / (right - left)) * (xMax - xMin);
    setHover(x.reduce((best, value, i) => (Math.abs(value - target) < Math.abs(x[best] - target) ? i : best), 0));
  };
  const onKey = (event: KeyboardEvent) => {
    const jump = Math.max(1, Math.round(x.length / 40));
    const from = hover ?? x.length - 1;
    const next = { ArrowLeft: from - jump, ArrowRight: from + jump, Home: 0, End: x.length - 1 }[event.key];
    if (event.key === 'Escape') setHover(undefined);
    if (next === undefined) return;
    event.preventDefault();
    setHover(Math.min(x.length - 1, Math.max(0, next)));
  };

  const shownTicks = (xTicks ?? niceTicks(xMin, xMax, width < 420 ? 3 : 5)).filter(
    (tick) => tick >= xMin && tick <= xMax,
  );
  const h = hover !== undefined && hover < x.length ? hover : undefined;
  const main = series.filter(({ faint }) => !faint);
  const showLegend = series.length > 1 || band;

  return (
    <figure>
      {showLegend && (
        <ul className={styles.legend}>
          {series.map(({ label, color, faint }) => (
            <li key={label}>
              <span className={styles.key} style={{ background: color, opacity: faint ? 0.4 : 1 }} />
              {label}
            </li>
          ))}
          {band && <li><span className={`${styles.key} ${styles.keyBand}`} />{band.label}</li>}
          {reference && <li><span className={`${styles.key} ${styles.keyDash}`} />{reference.label}</li>}
        </ul>
      )}
      <div ref={ref} className={styles.chart} style={{ minHeight: height }}>
        {width > 0 && (
          <svg
            className={styles.plot}
            height={height}
            viewBox={`0 0 ${width} ${height}`}
            role="img"
            aria-label={`${title}. Use the arrow keys to read values.`}
            tabIndex={0}
            onPointerMove={pointAt}
            onPointerDown={pointAt}
            onPointerLeave={() => setHover(undefined)}
            onBlur={() => setHover(undefined)}
            onKeyDown={onKey}
          >
            <clipPath id={clip}><rect x={left} y={0} width={Math.max(0, right - left)} height={height} /></clipPath>
            {marked && (
              <>
                <rect x={sx(marked.from)} y={TOP} width={Math.max(2, sx(marked.to) - sx(marked.from))}
                  height={height - TOP - BOTTOM} fill="var(--critical-soft)" />
                <text x={Math.min(sx(marked.from) + 4, right - marked.label.length * 7)} y={TOP - 7}>{marked.label}</text>
              </>
            )}
            {ticks.map((tick) => (
              <g key={tick}>
                <line x1={left} x2={right} y1={sy(tick)} y2={sy(tick)} stroke="var(--chart-grid)" />
                <text x={left - 8} y={sy(tick) + 4} textAnchor="end">{formatY(tick)}</text>
              </g>
            ))}
            {shownTicks.map((tick) => (
              <text key={tick} x={Math.min(Math.max(sx(tick), left + 12), right - 14)} y={height - 8} textAnchor="middle">
                {formatX(tick)}
              </text>
            ))}
            <g clipPath={`url(#${clip})`}>
              {band && (
                <path
                  d={`${line(band.high)}L${band.low.map((_, i, { length }) => {
                    const j = length - 1 - i;
                    return `${sx(x[j]).toFixed(1)} ${sy(band.low[j]).toFixed(1)}`;
                  }).join('L')}Z`}
                  fill="var(--chart-band)"
                />
              )}
              {reference && (
                <line x1={left} x2={right} y1={sy(reference.value)} y2={sy(reference.value)}
                  stroke="var(--ink-muted)" strokeWidth={1.5} strokeDasharray="6 4" />
              )}
              {series.map(({ label, color, values, faint }) => (
                <path key={label} d={line(values)} fill="none" stroke={color} strokeWidth={faint ? 1 : 2}
                  opacity={faint ? 0.4 : 1} strokeLinejoin="round" strokeLinecap="round" />
              ))}
            </g>
            {h !== undefined && (
              <>
                <line x1={sx(x[h])} x2={sx(x[h])} y1={TOP} y2={height - BOTTOM} stroke="var(--ink-muted)" />
                {main.map(({ label, color, values }) => (
                  <circle key={label} cx={sx(x[h])} cy={sy(values[h])} r={5} fill={color} stroke="var(--bg)" strokeWidth={2} />
                ))}
              </>
            )}
          </svg>
        )}
        {h !== undefined && (
          <div
            className={styles.tooltip}
            role="status"
            style={sx(x[h]) > width / 2 ? { right: width - sx(x[h]) + 12 } : { left: sx(x[h]) + 12 }}
          >
            {xLabel} {formatX(x[h])}
            {series.map(({ label, color, values, faint }) => (
              <div key={label}>
                <span className={styles.key} style={{ background: color, width: 10, opacity: faint ? 0.4 : 1 }} />
                {label}<b>{formatY(values[h])}</b>
              </div>
            ))}
            {band && <div>{band.label}<b>{formatY(band.low[h])} to {formatY(band.high[h])}</b></div>}
            {reference && <div>{reference.label}<b>{formatY(reference.value)}</b></div>}
          </div>
        )}
      </div>
      <details className={styles.data}>
        <summary>Show as a table</summary>
        <div className={styles.scroll} tabIndex={0} role="region" aria-label={`${title}, data`}>
          <table>
            <thead>
              <tr>
                <th scope="col">{xLabel}</th>
                {series.map(({ label }) => <th key={label} scope="col">{label}</th>)}
                {reference && <th scope="col">{reference.label}</th>}
              </tr>
            </thead>
            <tbody>
              {x.map((value, i) => (i % tableEvery && i !== x.length - 1 ? null : (
                <tr key={value}>
                  <td>{formatX(value)}</td>
                  {series.map(({ label, values }) => <td key={label}>{formatY(values[i])}</td>)}
                  {reference && <td>{formatY(reference.value)}</td>}
                </tr>
              )))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
