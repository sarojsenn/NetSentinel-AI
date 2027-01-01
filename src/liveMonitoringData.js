
// Mock data and data-source adapter for Live Monitoring.
// This can later be replaced with API or WebSocket data.

const protocols = ["HTTPS", "DNS", "TCP", "UDP", "SSH"];

const randomBetween = (min, max) =>
  Math.random() * (max - min) + min;

// Initial network statistics
export const createInitialSnapshot = () => ({
  latency: 24,
  jitter: 3.8,
  throughput: 842,
  packetLoss: 0.12,
  trafficIn: 18.4,
  trafficOut: 11.7,
  activeConnections: 1284,
  events: 24680,
});

// Generate changing network metrics
export const createMetricPoint = (previous = {}) => ({
  time: new Date().toLocaleTimeString([], {
    minute: "2-digit",
    second: "2-digit",
  }),

  latency: Math.max(
    8,
    (previous.latency ?? 24) + randomBetween(-5, 5)
  ),

  jitter: Math.max(
    0.5,
    (previous.jitter ?? 3.8) + randomBetween(-1.2, 1.2)
  ),

  throughput: Math.max(
    250,
    (previous.throughput ?? 842) + randomBetween(-100, 100)
  ),

  packetLoss: Math.max(
    0,
    Math.min(
      2.5,
      (previous.packetLoss ?? 0.12) + randomBetween(-0.12, 0.14)
    )
  ),
});

// Generate network traffic table data
export const createTrafficRows = () => {
  const now = Date.now();

  const apps = [
    ["api-gateway", "10.0.4.21", "172.16.0.8", "HTTPS", "443"],
    ["dns-resolver", "10.0.2.14", "8.8.8.8", "DNS", "53"],
    ["auth-service", "10.0.5.11", "10.0.1.4", "TCP", "8080"],
    ["edge-worker", "10.0.3.19", "192.168.1.20", "UDP", "514"],
    ["admin-console", "10.0.1.7", "10.0.8.3", "SSH", "22"],
    ["media-relay", "10.0.6.9", "172.16.2.12", "UDP", "3478"],
  ];

  return apps.map((a, i) => ({
    id: `${now}-${i}`,
    process: a[0],
    source: a[1],
    destination: a[2],
    protocol: a[3],
    port: a[4],
    bytes: `${Math.round(
      randomBetween(120, 9800)
    ).toLocaleString()} KB`,
    status: i === 4 ? "Encrypted" : "Allowed",
    age: `${Math.round(randomBetween(1, 58))}s ago`,
  }));
};

// Generate protocol distribution percentages
export const createProtocolDistribution = () => {
  const values = [36, 24, 18, 14, 8].map(v =>
    Math.max(4, v + Math.round(randomBetween(-4, 4)))
  );

  const total = values.reduce((a, b) => a + b, 0);

  return protocols.map((name, i) => ({
    name,
    value: Math.round((values[i] / total) * 100),
  }));
};

// Mock monitoring data source
export class MockMonitoringSource {
  connect(onData) {
    this.timer = setInterval(() => {
      onData(createMetricPoint());
    }, 2000);
  }

  disconnect() {
    if (this.timer) {
      clearInterval(this.timer);
    }

    this.timer = null;
  }
}
