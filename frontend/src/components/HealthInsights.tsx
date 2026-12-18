// Displays only data-derived changes produced by the usage analytics helper.
import { Activity, ArrowUpRight, Check } from 'lucide-react';
import type { HealthInsight } from '../types/usage';

interface HealthInsightsProps { insights: HealthInsight[]; service: string }

export function HealthInsights({ insights, service }: HealthInsightsProps) {
  // Keep the all-services panel concise; a selected service shows its own findings.
  const visibleInsights = (service === 'all' ? insights : insights.filter((insight) => insight.service === service)).slice(0, 4);
  return (
    <section className="panel insights-panel">
      <div className="panel-heading">
        <div><p className="eyebrow">SERVICE HEALTH</p><h2>Health insights</h2><p className="panel-subtitle">Error rate and average daily P95, recent vs prior period · {service === 'all' ? 'Across services' : service}</p></div>
        <div className="health-mark"><Activity size={17} /></div>
      </div>
      {!visibleInsights.length ? (
        <div className="healthy-state"><span><Check size={17} /></span><div><strong>Looking healthy</strong><p>No increasing error rate or latency in the available comparison.</p></div></div>
      ) : (
        <div className="insight-list">{visibleInsights.map((insight) => (
          <div className="insight" key={`${insight.service}-${insight.metric}`}>
            <span className="insight-alert"><ArrowUpRight size={16} /></span>
            <div className="insight-copy"><strong>{insight.service}</strong><span>{insight.metric} increased</span></div>
            <div className="insight-change">{insight.unit === 'percent' ? `${(insight.previous * 100).toFixed(2)}% → ${(insight.current * 100).toFixed(2)}%` : `${insight.previous.toFixed(0)} → ${insight.current.toFixed(0)} ms`}</div>
          </div>
        ))}</div>
      )}
    </section>
  );
}
