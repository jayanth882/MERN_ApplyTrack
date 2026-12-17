import {
  BarChart3,
  Briefcase,
  CalendarClock,
  Database,
  LayoutGrid,
  List,
  Sparkles,
} from 'lucide-react';
import { APPLICATION_STATUSES, STATUS_META } from '../constants/applicationOptions';

export default function Sidebar({
  viewMode,
  onViewModeChange,
  filters,
  onFilterChange,
  stats,
  dbConnected,
}) {
  const byStatus = stats?.byStatus ?? {};
  const total = stats?.total ?? 0;
  const dueFollowUps = stats?.dueFollowUps ?? 0;

  return (
    <aside className="sidebar" aria-label="Workspace Navigation">
      <div className="sidebar-brand">
        <div className="brand-logo">
          <Briefcase size={19} />
        </div>
        <div className="brand-text">
          <div className="brand-title-row">
            <span className="brand-name">ApplyTrack</span>
            <span className="brand-tag">PRO</span>
          </div>
          <span className="brand-sub">Career Pipeline</span>
        </div>
      </div>

      <div className="sidebar-section">
        <p className="sidebar-heading">Workspace</p>
        <nav className="sidebar-nav">
          <button
            type="button"
            className={`nav-item ${viewMode === 'board' && !filters.followUpDue ? 'active' : ''}`}
            onClick={() => {
              onFilterChange('followUpDue', false);
              onViewModeChange('board');
            }}
          >
            <LayoutGrid size={17} />
            <span>Pipeline Board</span>
          </button>

          <button
            type="button"
            className={`nav-item ${viewMode === 'list' && !filters.followUpDue ? 'active' : ''}`}
            onClick={() => {
              onFilterChange('followUpDue', false);
              onViewModeChange('list');
            }}
          >
            <List size={17} />
            <span>All Applications</span>
            <span className="nav-badge">{total}</span>
          </button>

          <button
            type="button"
            className={`nav-item ${filters.followUpDue ? 'active' : ''}`}
            onClick={() => {
              onFilterChange('followUpDue', !filters.followUpDue);
              if (viewMode === 'analytics') onViewModeChange('list');
            }}
          >
            <CalendarClock size={17} />
            <span>Due Follow-Ups</span>
            {dueFollowUps > 0 && (
              <span className="nav-badge nav-badge-amber">{dueFollowUps}</span>
            )}
          </button>

          <button
            type="button"
            className={`nav-item ${viewMode === 'analytics' ? 'active' : ''}`}
            onClick={() => {
              onFilterChange('followUpDue', false);
              onViewModeChange('analytics');
            }}
          >
            <BarChart3 size={17} />
            <span>Analytics &amp; Insights</span>
          </button>
        </nav>
      </div>

      <div className="sidebar-section">
        <p className="sidebar-heading">Filter by Stage</p>
        <div className="stage-filter-list">
          <button
            type="button"
            className={`stage-filter-item ${filters.status === 'All' ? 'active' : ''}`}
            onClick={() => {
              onFilterChange('status', 'All');
              if (viewMode === 'analytics') onViewModeChange('board');
            }}
          >
            <span className="stage-filter-left">
              <Sparkles size={14} />
              <span>All Stages</span>
            </span>
            <span className="stage-count">{total}</span>
          </button>

          {APPLICATION_STATUSES.map((status) => {
            const meta = STATUS_META[status];
            return (
              <button
                key={status}
                type="button"
                className={`stage-filter-item ${filters.status === status ? 'active' : ''}`}
                onClick={() => {
                  onFilterChange('status', filters.status === status ? 'All' : status);
                  if (viewMode === 'analytics') onViewModeChange('board');
                }}
              >
                <span className="stage-filter-left">
                  <span
                    className="stage-dot"
                    style={{ backgroundColor: meta.accent }}
                  />
                  <span>{status}</span>
                </span>
                <span className="stage-count">{byStatus[status] ?? 0}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="sidebar-footer">
        <div className="db-status-card">
          <Database size={15} className={dbConnected ? 'db-ok' : 'db-err'} />
          <div>
            <p className="db-status-title">
              {dbConnected ? 'MongoDB Connected' : 'API Disconnected'}
            </p>
            <p className="db-status-sub">Local Persistence Active</p>
          </div>
          <span className={`pulse-dot ${dbConnected ? 'online' : 'offline'}`} />
        </div>
      </div>
    </aside>
  );
}
