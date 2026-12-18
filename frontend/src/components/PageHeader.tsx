// Dashboard title, description, and the active data coverage/date range.
import { Clock3, Server } from 'lucide-react';

interface PageHeaderProps { dateRange: string }

export function PageHeader({ dateRange }: PageHeaderProps) {
  return (
    <section className="page-heading">
      <div>
        <div className="title-kicker"><span className="heading-icon"><Server size={15} /></span>OPERATIONS OVERVIEW</div>
        <h1>Service Usage Dashboard</h1>
        <p>Monitor traffic, reliability, and spend across your services.</p>
      </div>
      <div className="date-pill"><Clock3 size={15} /><span>{dateRange}</span></div>
    </section>
  );
}
