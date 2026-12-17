import { CalendarClock, Laptop, TrendingUp } from 'lucide-react';
import {
  APPLICATION_STATUSES,
  STATUS_META,
  WORK_MODES,
} from '../constants/applicationOptions';
import {
  formatDate,
  formatSalaryRange,
  getCompanyAvatar,
  getFollowUpState,
} from '../utils/formatters';

export default function AnalyticsView({ applications, stats, onSelect }) {
  const total = stats?.total ?? 0;
  const byStatus = stats?.byStatus ?? {};
  const byWorkMode = stats?.byWorkMode ?? {};

  const followUpQueue = applications
    .filter((app) => {
      const state = getFollowUpState(app.followUpDate, app.status);
      return state === 'overdue' || state === 'today' || state === 'upcoming';
    })
    .sort((a, b) => new Date(a.followUpDate) - new Date(b.followUpDate));

  return (
    <div className="analytics-grid">
      <section className="analytics-card">
        <div className="analytics-card-header">
          <TrendingUp size={18} className="analytics-icon-indigo" />
          <div>
            <h3>Pipeline Conversion Funnel</h3>
            <p>Distribution of your applications across hiring stages</p>
          </div>
        </div>

        <div className="funnel-list">
          {APPLICATION_STATUSES.map((status) => {
            const count = byStatus[status] || 0;
            const pct = total > 0 ? Math.round((count / total) * 100) : 0;
            const meta = STATUS_META[status];

            return (
              <div key={status} className="funnel-row">
                <div className="funnel-label-row">
                  <span className="funnel-stage">
                    <span
                      className="legend-dot"
                      style={{ backgroundColor: meta.accent }}
                    />
                    {status}
                  </span>
                  <span className="funnel-numbers">
                    <strong>{count}</strong> ({pct}%)
                  </span>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${pct}%`, backgroundColor: meta.accent }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="analytics-card">
        <div className="analytics-card-header">
          <Laptop size={18} className="analytics-icon-blue" />
          <div>
            <h3>Work Mode Breakdown</h3>
            <p>Remote, hybrid, and onsite balance in your job search</p>
          </div>
        </div>

        <div className="funnel-list">
          {WORK_MODES.map((mode) => {
            const count = byWorkMode[mode] || 0;
            const pct = total > 0 ? Math.round((count / total) * 100) : 0;
            const colors = {
              Remote: '#10b981',
              Hybrid: '#6366f1',
              Onsite: '#f59e0b',
            };

            return (
              <div key={mode} className="funnel-row">
                <div className="funnel-label-row">
                  <span className="funnel-stage">{mode}</span>
                  <span className="funnel-numbers">
                    <strong>{count}</strong> ({pct}%)
                  </span>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${pct}%`, backgroundColor: colors[mode] }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="analytics-card analytics-card-wide">
        <div className="analytics-card-header">
          <CalendarClock size={18} className="analytics-icon-amber" />
          <div>
            <h3>Upcoming &amp; Overdue Follow-Ups</h3>
            <p>Click any application to review notes or update its stage</p>
          </div>
        </div>

        {followUpQueue.length === 0 ? (
          <p className="muted">No scheduled follow-ups in the active pipeline.</p>
        ) : (
          <div className="queue-list">
            {followUpQueue.map((app) => {
              const state = getFollowUpState(app.followUpDate, app.status);
              const avatar = getCompanyAvatar(app.company);
              return (
                <button
                  key={app._id}
                  type="button"
                  className="queue-item"
                  onClick={() => onSelect(app)}
                >
                  <div className="queue-item-left">
                    <span className="company-avatar" style={avatar.style}>
                      {avatar.initial}
                    </span>
                    <div>
                      <div className="queue-company">{app.company}</div>
                      <div className="queue-role">
                        {app.role} · {formatSalaryRange(app.salaryMin, app.salaryMax)}
                      </div>
                    </div>
                  </div>
                  <div className="queue-item-right">
                    <span className="meta-pill">{app.status}</span>
                    <span className={`followup-badge followup-${state}`}>
                      {state === 'overdue'
                        ? `Overdue (${formatDate(app.followUpDate)})`
                        : state === 'today'
                          ? 'Due today'
                          : formatDate(app.followUpDate)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
