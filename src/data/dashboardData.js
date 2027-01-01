import { LayoutDashboard, Radio, BarChart3, ShieldAlert, History, Stethoscope, FlaskConical, Settings, Activity, Gauge, Network, Signal } from 'lucide-react';

export const navGroups = [
  { label: 'Main', items: [
    { label: 'Overview', path: '/', icon: LayoutDashboard },
    { label: 'Live Monitoring', path: '/live-monitoring', icon: Radio },
    { label: 'Performance Analytics', path: '/analytics', icon: BarChart3 } ] },
  { label: 'Security', items: [
    { label: 'Security Centre', path: '/security', icon: ShieldAlert },
    { label: 'Incident History', path: '/incidents', icon: History } ] },
  { label: 'Intelligence', items: [
    { label: 'AI Diagnosis', path: '/diagnosis', icon: Stethoscope },
    { label: 'RL Simulator', path: '/rl', icon: FlaskConical } ] },
  { label: 'System', items: [ { label: 'Settings', path: '/settings', icon: Settings } ] },
];

const wave = (n, base, amp, phase) =>
  Array.from({ length: n }, (_, i) => Math.round(base + amp * Math.sin(i / 3 + phase) + ((i * 37) % 9) - 4));

export const hours = Array.from({ length: 24 }, (_, i) => `${String((i + 1) % 24).padStart(2, '0')}:00`);
const inc = wave(24, 78, 34, 0), out = wave(24, 42, 18, 1.4), lat = wave(24, 30, 9, 0.6);
lat[17] = 58; lat[18] = 52; inc[17] = 128; inc[18] = 121; // congestion window
export const trafficSeries = hours.map((t, i) => ({ time: t, incoming: inc[i], outgoing: out[i] }));
export const latencySeries = hours.map((t, i) => ({ time: t, latency: lat[i] }));

export const metrics = [
  { name: 'Network Latency', value: '32', unit: 'ms', change: 4.2, goodWhen: 'down', icon: Activity, spark: lat.slice(-12) },
  { name: 'Throughput', value: '124', unit: 'Mbps', change: 8.5, goodWhen: 'up', icon: Gauge, spark: inc.slice(-12) },
  { name: 'Packet Loss', value: '0.4', unit: '%', change: -0.2, goodWhen: 'down', icon: Network, spark: wave(12, 4, 2, 2) },
  { name: 'Jitter', value: '5.2', unit: 'ms', change: -1.1, goodWhen: 'down', icon: Signal, spark: wave(12, 10, 4, 3) },
];

export const health = {
  status: 'Healthy', availability: '99.8%', interfaces: 3, alerts: 2,
  note: 'All monitored links are reachable. Two open alerts relate to the congestion window between 17:00 and 19:00.',
  ports: [ { name: 'eth0', role: 'Uplink', load: 78, state: 'warn' }, { name: 'wlan0', role: 'Wireless', load: 34, state: 'ok' }, { name: 'lo', role: 'Loopback', load: 2, state: 'ok' } ],
};

export const activity = [
  { time: '19:42:10', event: 'Traffic threshold exceeded', iface: 'eth0', status: 'Warning' },
  { time: '19:30:55', event: 'High latency detected', iface: 'eth0', status: 'Warning' },
  { time: '18:58:03', event: 'Interface status changed', iface: 'wlan0', status: 'Info' },
  { time: '18:12:41', event: 'Monitoring started', iface: 'lo', status: 'Success' },
  { time: '17:47:19', event: 'Packet capture rotated', iface: 'eth0', status: 'Info' },
];

export const alerts = [
  { title: 'Suspicious traffic pattern', severity: 'High', time: '19:44', status: 'Open' },
  { title: 'High latency detected', severity: 'Medium', time: '19:30', status: 'Investigating' },
  { title: 'DNS response time elevated', severity: 'Low', time: '16:05', status: 'Resolved' },
];

export const insight = {
  summary: 'Possible network congestion detected on Interface eth0. Increased latency and high traffic utilisation were observed during the monitoring period.',
  model: 'Isolation Forest', category: 'Performance Anomaly', score: '0.82', window: '17:00 to 19:00',
};

export const components = [
  { name: 'Network Monitor', status: 'Online', tone: 'ok' },
  { name: 'Performance Detection Model', status: 'Ready', tone: 'ok' },
  { name: 'Security Detection Model', status: 'Ready', tone: 'ok' },
  { name: 'AI Diagnosis Service', status: 'Available', tone: 'ok' },
  { name: 'RL Simulator', status: 'Idle', tone: 'idle' },
];
