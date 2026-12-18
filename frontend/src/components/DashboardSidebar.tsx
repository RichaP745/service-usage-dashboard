// Static dashboard navigation and signed-in account indicator.
import { Activity, LayoutDashboard, UserRound } from 'lucide-react';

export function DashboardSidebar() {
  return (
    <aside className="sidebar">
      <a className="brand" href="#dashboard" aria-label="Service Usage Dashboard home">
        <span className="brand-mark"><Activity size={18} /></span>
        <span>Usage<span className="brand-accent">.ops</span></span>
      </a>
      <p className="sidebar-label">WORKSPACE</p>
      <a className="sidebar-link active" href="#dashboard">
        <LayoutDashboard size={17} />
        <span>Overview</span>
      </a>
      <div className="sidebar-account">
        <span className="account-icon"><UserRound size={18} /></span>
        <span className="account-copy"><strong>Account</strong><small>Signed in</small></span>
      </div>
    </aside>
  );
}
