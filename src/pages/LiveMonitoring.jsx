
import { useEffect, useMemo, useRef, useState } from "react";

import {
  createInitialSnapshot,
  createMetricPoint,
  createProtocolDistribution,
  createTrafficRows,
  MockMonitoringSource,
} from "../liveMonitoringData.js";

import "../LiveMonitoring.css";

// Available graph time ranges
const RANGES = [
  { label: "1 MIN", count: 30 },
  { label: "5 MIN", count: 150 },
  { label: "15 MIN", count: 450 },
  { label: "1 HR", count: 1800 },
];
// Small graph inside each metric card
function Sparkline({ values, color = "#42e8dc" }) {
  const points = values.length ? values : [0, 1];

  const min = Math.min(...points);
  const max = Math.max(...points);

  const coords = points.map((v, i) => {
    const x =
      points.length === 1
        ? 50
        : (i / (points.length - 1)) * 100;

    const y = 34 - ((v - min) / (max - min || 1)) * 28;

    return `${x},${y}`;
  }).join(" ");

  return (
    <svg
      className="lm-sparkline"
      viewBox="0 0 100 40"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <polyline
        points={coords}
        fill="none"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Reusable performance graph
function TrendChart({
  title,
  subtitle,
  data,
  dataKey,
  color,
  unit,
  precision = 0,
  rangeLabel,
}) {
  const values = data.map(point => point[dataKey]);

  const min = Math.min(...values);
  const max = Math.max(...values);
  const spread = max - min || 1;

  const coords = values.map((v, i) => {
    const x =
      data.length < 2
        ? 0
        : (i / (data.length - 1)) * 100;

    const y = 90 - ((v - min) / spread) * 76;

    return `${x},${y}`;
  });

  const line = coords.join(" ");
  const area = `0,100 ${line} 100,100`;

  const latest = values[values.length - 1] ?? 0;

  return (
    <section className="lm-panel lm-chart-panel">

      <div className="lm-panel-heading">
        <div>
          <h3>{title}</h3>
          <p>{subtitle}</p>
        </div>

        <span className="lm-chart-live">
          <i /> LIVE
        </span>
      </div>

      <div className="lm-chart-value">
        {latest.toFixed(precision)}
        <small>{unit}</small>
      </div>

      <div className="lm-chart-wrap">

        <div className="lm-y-labels">
          <span>{max.toFixed(precision)}</span>
          <span>{((max + min) / 2).toFixed(precision)}</span>
          <span>{min.toFixed(precision)}</span>
        </div>

        <svg
          className="lm-chart"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          role="img"
          aria-label={`${title} trend chart`}
        >
          {[14, 52, 90].map(y => (
            <line
              key={y}
              x1="0"
              x2="100"
              y1={y}
              y2={y}
              className="lm-gridline"
            />
          ))}

          <polygon
            points={area}
            fill={color}
            opacity=".10"
          />

          <polyline
            points={line}
            fill="none"
            stroke={color}
            strokeWidth="1.8"
            vectorEffect="non-scaling-stroke"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {coords.length > 0 && (
            <circle
              cx={coords[coords.length - 1].split(",")[0]}
              cy={coords[coords.length - 1].split(",")[1]}
              r="2.2"
              fill={color}
            />
          )}
        </svg>
      </div>

      <div className="lm-chart-foot">
        <span>{rangeLabel} ago</span>
        <span>NOW</span>
      </div>

    </section>
  );
}

// Reusable network metric card
function MetricCard({
  label,
  value,
  unit,
  change,
  status,
  color,
  icon,
  values,
}) {
  const positive = change.startsWith("+");

  return (
    <article
      className="lm-metric-card"
      style={{ "--metric-color": color }}
    >
      <div className="lm-metric-top">
        <span className="lm-metric-icon">{icon}</span>

        <span
          className={`lm-change ${
            positive ? "lm-change-up" : "lm-change-down"
          }`}
        >
          {change} <small>vs avg</small>
        </span>
      </div>

      <div className="lm-metric-label">
        {label}
      </div>

      <div className="lm-metric-number">
        {value}
        <small>{unit}</small>
      </div>

      <Sparkline values={values} color={color} />

      <div className="lm-metric-bottom">
        <span className="lm-status-dot" />
        {status}
      </div>
    </article>
  );
}

// Protocol-wise donut chart
function ProtocolPanel({ protocols }) {
  const colors = [
    "#42e8dc",
    "#7c8cff",
    "#b58cff",
    "#f5b85b",
    "#ff7f9f",
  ];

  let cumulative = 0;

  const gradient = protocols.map((p, i) => {
    const start = cumulative;
    cumulative += p.value;

    return `${colors[i]} ${start}% ${cumulative}%`;
  }).join(", ");

  return (
    <section className="lm-panel lm-protocol-panel">

      <div className="lm-panel-heading">
        <div>
          <h3>Protocol distribution</h3>
          <p>Share of observed network traffic</p>
        </div>

        <span className="lm-mini-tag">
          BY VOLUME
        </span>
      </div>

      <div className="lm-protocol-content">

        <div
          className="lm-donut"
          style={{
            background: `conic-gradient(${gradient})`,
          }}
        >
          <div className="lm-donut-hole">
            <strong>
              {protocols.reduce((a, p) => a + p.value, 0)}%
            </strong>
            <span>TRAFFIC</span>
          </div>
        </div>

        <div className="lm-legend">
          {protocols.map((p, i) => (
            <div className="lm-legend-row" key={p.name}>
              <span>
                <i style={{ background: colors[i] }} />
                {p.name}
              </span>

              <b>{p.value}%</b>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}

// MAIN LIVE MONITORING PAGE
export default function LiveMonitoring() {

  const [running, setRunning] = useState(true);
  const [paused, setPaused] = useState(false);

  const [range, setRange] = useState("5 MIN");

  const [snapshot, setSnapshot] = useState(
    createInitialSnapshot
  );

  const [history, setHistory] = useState(() =>
  Array.from({ length: 1800 }, (_, i) => {
    const p = createMetricPoint();

    return {
      ...p,
      time: new Date(
        Date.now() - (1799 - i) * 2000
      ).toLocaleTimeString([], {
        minute: "2-digit",
        second: "2-digit",
      }),
    };
  })
);

  const [traffic, setTraffic] = useState(
    createTrafficRows
  );

  const [protocols, setProtocols] = useState(
    createProtocolDistribution
  );

  const sourceRef = useRef(null);

  // Automatic mock data updates
  useEffect(() => {

    if (!running || paused) {
      return undefined;
    }

    const source = new MockMonitoringSource();

    sourceRef.current = source;

    source.connect(point => {

      setHistory(prev => [
        ...prev.slice(-1799),
        point,
      ]);

      setSnapshot(prev => ({
        ...prev,

        latency: point.latency,
        jitter: point.jitter,
        throughput: point.throughput,
        packetLoss: point.packetLoss,

        trafficIn: Math.max(
          5,
          prev.trafficIn + (Math.random() - 0.5) * 2
        ),

        trafficOut: Math.max(
          3,
          prev.trafficOut + (Math.random() - 0.5) * 1.5
        ),

        activeConnections: Math.max(
          900,
          Math.round(
            prev.activeConnections +
            (Math.random() - 0.5) * 35
          )
        ),

        events:
          prev.events + Math.round(Math.random() * 8 + 1),
      }));

      setTraffic(createTrafficRows());
      setProtocols(createProtocolDistribution());

    });

    return () => source.disconnect();

  }, [running, paused]);

  // Clean up timer when page is removed
  useEffect(() => {
    return () => sourceRef.current?.disconnect();
  }, []);

  // Selected graph time range
  const visibleHistory = useMemo(() => {

    const selected = RANGES.find(
      item => item.label === range
    );

    return history.slice(
      -(selected?.count ?? 30)
    );

  }, [history, range]);

  // Average latency
  const averageLatency = useMemo(() => {

    return (
      history.reduce((a, p) => a + p.latency, 0) /
      (history.length || 1)
    );

  }, [history]);

  // Network health score
const healthScore = Math.max(
  0,
  Math.min(
    100,
    Math.round(
      100
      - Math.max(0, (snapshot.latency - 20) * 0.8)
      - Math.max(0, (snapshot.jitter - 5) * 1.5)
      - snapshot.packetLoss * 10
    )
  )
);

const healthStatus =
  healthScore >= 80
    ? "HEALTHY"
    : healthScore >= 55
    ? "WARNING"
    : "CRITICAL";

  // Stop monitoring
  const stop = () => {
    setRunning(false);
    setPaused(false);
  };

  // Start or resume monitoring
  const start = () => {

    if (!running) {
      setHistory(prev => [
        ...prev.slice(-1799),
        createMetricPoint(snapshot),
      ]);
    }

    setRunning(true);
    setPaused(false);
  };

  return (
    <main className="lm-page">

      <div className="lm-ambient lm-ambient-one" />
      <div className="lm-ambient lm-ambient-two" />

      {/* PAGE HEADER */}
      <header className="lm-page-header">

        <div>
          <div className="lm-eyebrow">
            <span className="lm-eyebrow-line" />
            NETWORK INTELLIGENCE / TELEMETRY
          </div>

          <h1>
            Live <span>Monitoring</span>
          </h1>

          <p className="lm-header-subtitle">
            Real-time visibility across your network infrastructure.
          </p>
        </div>

        <div className="lm-header-actions">

          <div
            className={`lm-connection ${
              running && !paused ? "is-live" : ""
            }`}
          >
            <i />

            {!running
              ? "MONITORING STOPPED"
              : paused
              ? "MONITORING PAUSED"
              : "SYSTEM LIVE"}
          </div>

          <div className="lm-updated">
            AUTO-REFRESH <b>2 SEC</b>
          </div>

        </div>
      </header>

      {/* MONITORING CONTROLS */}
      <section className="lm-commandbar">

        <div className="lm-command-left">

          <span className="lm-command-symbol">
            ⌁
          </span>

          <div>
            <b>NETWORK OVERVIEW</b>

            <small>
              Global telemetry stream
              <span>•</span>
              Node cluster / 04
            </small>
          </div>

        </div>

        <div className="lm-controls">

          <button
            className="lm-btn lm-btn-start"
            onClick={start}
            disabled={running && !paused}
          >
            ▶ Start
          </button>

          <button
            className="lm-btn"
            onClick={() => setPaused(v => !v)}
            disabled={!running}
          >
            {paused ? "▶ Resume" : "Ⅱ Pause"}
          </button>

          <button
            className="lm-btn lm-btn-stop"
            onClick={stop}
            disabled={!running}
          >
            ■ Stop
          </button>

        </div>
      </section>


      {/* NETWORK HEALTH SCORE */}
<section className="lm-health-card">
  <div className="lm-health-info">
    <span className="lm-health-label">NETWORK HEALTH</span>
    <h2>Overall Network Status</h2>
    <p>Calculated from live network performance metrics</p>

    <div className="lm-health-status">
      <span
        className="lm-health-dot"
        style={{
          background:
            healthScore >= 80
              ? "#42e8dc"
              : healthScore >= 55
              ? "#f5b85b"
              : "#ff7f9f",
        }}
      />
      {healthStatus}
    </div>
  </div>

  <div
    className="lm-health-gauge"
    style={{
      background: `conic-gradient(
        ${healthScore >= 80 ? "#42e8dc" : healthScore >= 55 ? "#f5b85b" : "#ff7f9f"}
        ${healthScore}%,
        #26364a ${healthScore}%
      )`,
    }}
  >
    <div className="lm-health-gauge-inner">
      <strong>{healthScore}</strong>
      <span>OUT OF 100</span>
    </div>
  </div>
</section>

      {/* METRIC CARDS */}
      <section className="lm-metrics-grid">

        <MetricCard
          label="LATENCY"
          value={snapshot.latency.toFixed(1)}
          unit="ms"
          change="-4.2%"
          status="Optimal response"
          color="#42e8dc"
          icon="◉"
          values={history.slice(-12).map(p => p.latency)}
        />

        <MetricCard
          label="JITTER"
          value={snapshot.jitter.toFixed(1)}
          unit="ms"
          change="+1.8%"
          status="Stable connection"
          color="#8d9aff"
          icon="⌁"
          values={history.slice(-12).map(p => p.jitter)}
        />

        <MetricCard
          label="THROUGHPUT"
          value={snapshot.throughput.toFixed(0)}
          unit="Mbps"
          change="+8.6%"
          status="High bandwidth"
          color="#b58cff"
          icon="⇅"
          values={history.slice(-12).map(p => p.throughput)}
        />

        <MetricCard
          label="PACKET LOSS"
          value={snapshot.packetLoss.toFixed(2)}
          unit="%"
          change="-0.3%"
          status="Within threshold"
          color="#f5b85b"
          icon="◎"
          values={history.slice(-12).map(p => p.packetLoss)}
        />

      </section>

      {/* PERFORMANCE ANALYTICS */}
      <div className="lm-section-heading">

        <div>
          <span>01</span>
          <h2>Performance analytics</h2>
        </div>

        <div className="lm-range-picker">

          {RANGES.map(r => (
            <button
              key={r.label}
              className={range === r.label ? "active" : ""}
              onClick={() => setRange(r.label)}
            >
              {r.label}
            </button>
          ))}

        </div>
      </div>

      {/* FOUR PERFORMANCE GRAPHS */}
      <section className="lm-charts-grid">

        <TrendChart
          title="Latency"
          subtitle="Round-trip response time"
          data={visibleHistory}
          dataKey="latency"
          color="#42e8dc"
          unit="ms"
          precision={1}
          rangeLabel={range}
        />

        <TrendChart
          title="Jitter"
          subtitle="Packet delay variation"
          data={visibleHistory}
          dataKey="jitter"
          color="#8d9aff"
          unit="ms"
          precision={1}
          rangeLabel={range}
        />

        <TrendChart
          title="Throughput"
          subtitle="Data transfer rate"
          data={visibleHistory}
          dataKey="throughput"
          color="#b58cff"
          unit="Mbps"
          precision={0}
          rangeLabel={range}
        />

        <TrendChart
          title="Packet loss"
          subtitle="Lost packets percentage"
          data={visibleHistory}
          dataKey="packetLoss"
          color="#f5b85b"
          unit="%"
          precision={2}
          rangeLabel={range}
        />

      </section>

      {/* NETWORK TRAFFIC */}
      <div className="lm-section-heading lm-traffic-heading">

        <div>
          <span>02</span>
          <h2>Traffic intelligence</h2>
        </div>

        <div className="lm-live-caption">
          <i /> STREAMING TELEMETRY
        </div>

      </div>

      <section className="lm-lower-grid">

        {/* PROTOCOL DISTRIBUTION */}
        <ProtocolPanel protocols={protocols} />

        {/* TRAFFIC TABLE */}
        <section className="lm-panel lm-traffic-panel">

          <div className="lm-panel-heading">

            <div>
              <h3>Active traffic flows</h3>

              <p>
                Latest observed connections across monitored nodes
              </p>
            </div>

            <span className="lm-mini-tag">
              {traffic.length} FLOWS
            </span>

          </div>

          <div className="lm-table-scroll">

            <table className="lm-table">

              <thead>
                <tr>
                  <th>PROCESS / NODE</th>
                  <th>SOURCE</th>
                  <th>DESTINATION</th>
                  <th>PROTOCOL</th>
                  <th>VOLUME</th>
                  <th>STATE</th>
                </tr>
              </thead>

              <tbody>

                {traffic.map(row => (
                  <tr key={row.id}>

                    <td>
                      <b className="lm-process">
                        {row.process}
                      </b>

                      <small>{row.age}</small>
                    </td>

                    <td>{row.source}</td>
                    <td>{row.destination}</td>

                    <td>
                      <span
                        className={`lm-protocol-pill p-${row.protocol.toLowerCase()}`}
                      >
                        {row.protocol}
                      </span>
                    </td>

                    <td>{row.bytes}</td>

                    <td>
                      <span className="lm-allowed">
                        <i />
                        {row.status}
                      </span>
                    </td>

                  </tr>
                ))}

              </tbody>
            </table>

          </div>

          <div className="lm-table-footer">
            <span>
              Showing latest simulated traffic events
            </span>

            <span>
              Updated automatically <i>↻</i>
            </span>
          </div>

        </section>

      </section>

      {/* FOOTER */}
      <footer className="lm-footer">

        <div>
          <span className="lm-footer-mark">N</span>

          <span>
            NETSENTINEL <b>AI</b>
          </span>

          <small>
            MONITORING ENGINE / MOCK DATA MODE
          </small>
        </div>

        <div className="lm-footer-stats">

          <span>
            AVG LATENCY
            <b>{averageLatency.toFixed(1)} ms</b>
          </span>

          <span>
            ACTIVE CONNECTIONS
            <b>{snapshot.activeConnections.toLocaleString()}</b>
          </span>

          <span>
            EVENTS PROCESSED
            <b>{snapshot.events.toLocaleString()}</b>
          </span>

        </div>

      </footer>

    </main>
  );
}
