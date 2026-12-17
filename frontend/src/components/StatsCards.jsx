import { Briefcase, CalendarClock, Layers, TrendingUp } from 'lucide-react';
import { APPLICATION_STATUSES, STATUS_META } from '../constants/applicationOptions';

export default function StatsCards({ stats, followUpDueOnly, onToggleFollowUpDue }) {
  const total = stats?.total ?? 0;
  const activePipeline = stats?.activePipeline ?? 0;
  const interviewRate = stats?.interviewRate ?? 0;
  const dueFollowUps = stats?.dueFollowUps ?? 0;
  const byStatus = stats?.byStatus ?? {};

  return (
    <section className="stats-section" aria-label="Pipeline Summary">
      <div className="stats-grid">
        <div className="stat-card stat-card-indigo">
          <div className="stat-card-top">
            <span className="stat-label">Total Applications</span>
            <div className="stat-icon stat-icon-indigo">
              <Layers size={18} />
            </div>
          </div>
          <p className="stat-value">{total}</p>
          <p className="stat-sub">Tracked across 5 pipeline stages</p>
        </div>

        <div className="stat-card stat-card-blue">
          <div className="stat-card-top">
            <span className="stat-label">Active Pipeline</span>
            <div className="stat-icon stat-icon-blue">
              <Briefcase size={18} />
            </div>
          </div>
          <p className="stat-value">{activePipeline}</p>
          <p className="stat-sub">Applied &amp; interviewing roles</p>
        </div>

        <div className="stat-card stat-card-emerald">
          <div className="stat-card-top">
            <span className="stat-label">Interview Rate</span>
            <div className="stat-icon stat-icon-emerald">
              <TrendingUp size={18} />
            </div>
          </div>
          <p className="stat-value">{interviewRate}%</p>
          <p className="stat-sub">Applications reaching interviews</p>
        </div>

        <button
          type="button"
          className={`stat-card stat-card-amber stat-card-action ${
            followUpDueOnly ? 'stat-card-active' : ''
          }`}
          onClick={onToggleFollowUpDue}
          title="Filter applications with follow-ups due today or overdue"
        >
          <div className="stat-card-top">
            <span className="stat-label">Due Follow-Ups</span>
            <div className={`stat-icon ${dueFollowUps > 0 ? 'stat-icon-amber' : 'stat-icon-slate'}`}>
              <CalendarClock size={18} />
            </div>
          </div>
          <p className="stat-value">
            {dueFollowUps}
            {followUpDueOnly && <span className="stat-pill">Filtered</span>}
          </p>
          <p className="stat-sub">
            {followUpDueOnly ? 'Click to show all applications' : 'Click to filter action items'}
          </p>
        </button>
      </div>

      {total > 0 && (
        <div className="pipeline-strip" aria-label="Stage breakdown">
          <div className="pipeline-bar">
            {APPLICATION_STATUSES.map((status) => {
              const count = byStatus[status] || 0;
              if (!count) return null;
              const pct = (count / total) * 100;
              return (
                <div
                  key={status}
                  className="pipeline-segment"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: STATUS_META[status].accent,
                  }}
                  title={`${status}: ${count} (${pct.toFixed(0)}%)`}
                />
              );
            })}
          </div>
          <div className="pipeline-legend">
            {APPLICATION_STATUSES.map((status) => (
              <span key={status} className="legend-item">
                <span
                  className="legend-dot"
                  style={{ backgroundColor: STATUS_META[status].accent }}
                />
                {status}: <strong>{byStatus[status] || 0}</strong>
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
