// Shared loading, API error, retry, and no-data presentations.
import { AlertCircle, LoaderCircle, RefreshCw, Zap } from 'lucide-react';

interface DashboardStateProps {
  type: 'loading' | 'error' | 'empty';
  message?: string;
  onRetry?: () => void;
}

export function DashboardState({ type, message, onRetry }: DashboardStateProps) {
  if (type === 'loading') {
    return <div className="state-card loading-state"><LoaderCircle size={24} className="spinner" /><div><h2>Loading usage data</h2><p>Connecting to your services…</p></div></div>;
  }
  if (type === 'error') {
    return <div className="state-card error-state"><span className="state-symbol"><AlertCircle size={21} /></span><div><h2>Couldn’t load dashboard data</h2><p>{message}. Check that the backend is running, then try again.</p><button className="retry-button" onClick={onRetry}><RefreshCw size={14} /> Retry</button></div></div>;
  }
  return <div className="state-card"><span className="state-symbol"><Zap size={21} /></span><div><h2>No usage data yet</h2><p>The API returned no records for this date range.</p></div></div>;
}
