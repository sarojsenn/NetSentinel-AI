import { useState } from 'react';
import { RefreshCw } from 'lucide-react';

export default function WelcomeHeader() {
  const [updated, setUpdated] = useState(new Date());
  const [spin, setSpin] = useState(false);
  const refresh = () => { setSpin(true); setTimeout(() => { setUpdated(new Date()); setSpin(false); }, 600); };

  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Network Overview</h2>
        <p className="text-sm text-muted mt-1 max-w-xl">Monitor network health, analyse traffic and identify potential issues from one place.</p>
      </div>
      <div className="flex items-center gap-3 text-xs text-muted">
        <span>Last updated {updated.toLocaleTimeString('en-GB')}</span>
        <button className="btn" onClick={refresh}><RefreshCw size={15} className={spin ? 'animate-spin' : ''} /> Refresh</button>
      </div>
    </div>
  );
}
