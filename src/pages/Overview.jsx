import useReveal from '../hooks/useReveal.js';
import WelcomeHeader from '../components/dashboard/WelcomeHeader.jsx';
import NetworkHealth from '../components/dashboard/NetworkHealth.jsx';
import MetricCard from '../components/dashboard/MetricCard.jsx';
import TrafficChart from '../components/dashboard/TrafficChart.jsx';
import LatencyChart from '../components/dashboard/LatencyChart.jsx';
import RecentActivity from '../components/dashboard/RecentActivity.jsx';
import RecentAlerts from '../components/dashboard/RecentAlerts.jsx';
import AIInsights from '../components/dashboard/AIInsights.jsx';
import ComponentStatus from '../components/dashboard/ComponentStatus.jsx';
import { metrics } from '../data/dashboardData.js';

// Wrapper that reveals its children as they scroll into view.
const Reveal = ({ children, className = '' }) => <div ref={useReveal()} className={`reveal ${className}`}>{children}</div>;

export default function Overview() {
  return (
    <div className="max-w-[1400px] mx-auto space-y-6">
      <WelcomeHeader />
      <Reveal><NetworkHealth /></Reveal>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 max-[400px]:grid-cols-1">
        {metrics.map((m) => <Reveal key={m.name}><MetricCard {...m} /></Reveal>)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Reveal><TrafficChart /></Reveal>
        <Reveal><LatencyChart /></Reveal>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <Reveal className="lg:col-span-3"><RecentActivity /></Reveal>
        <Reveal className="lg:col-span-2"><RecentAlerts /></Reveal>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <Reveal className="lg:col-span-3"><AIInsights /></Reveal>
        <Reveal className="lg:col-span-2"><ComponentStatus /></Reveal>
      </div>
    </div>
  );
}
