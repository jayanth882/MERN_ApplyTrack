import { BarChart3, LayoutGrid, List, Search, X } from 'lucide-react';
import {
  APPLICATION_STATUSES,
  PRIORITIES,
  SORT_OPTIONS,
  WORK_MODES,
} from '../constants/applicationOptions';

export default function FilterBar({
  filters,
  onFilterChange,
  onClearFilters,
  viewMode,
  onViewModeChange,
}) {
  const hasActiveFilters =
    Boolean(filters.search) ||
    filters.status !== 'All' ||
    filters.workMode !== 'All' ||
    filters.priority !== 'All' ||
    filters.followUpDue;

  return (
    <section className="toolbar" aria-label="Filters and Views">
      <div className="toolbar-row">
        <div className="search-box">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onFilterChange('search', e.target.value)}
            placeholder="Search company, role, location, or notes..."
            aria-label="Search applications"
          />
          {filters.search && (
            <button
              type="button"
              className="icon-clear-btn"
              onClick={() => onFilterChange('search', '')}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="filter-controls">
          <select
            value={filters.status}
            onChange={(e) => onFilterChange('status', e.target.value)}
            aria-label="Filter by status"
          >
            <option value="All">All Statuses</option>
            {APPLICATION_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={filters.workMode}
            onChange={(e) => onFilterChange('workMode', e.target.value)}
            aria-label="Filter by work mode"
          >
            <option value="All">All Modes</option>
            {WORK_MODES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>

          <select
            value={filters.priority}
            onChange={(e) => onFilterChange('priority', e.target.value)}
            aria-label="Filter by priority"
          >
            <option value="All">All Priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p} Priority
              </option>
            ))}
          </select>

          <select
            value={filters.sort}
            onChange={(e) => onFilterChange('sort', e.target.value)}
            aria-label="Sort applications"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                Sort: {opt.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            className={`chip-btn ${filters.followUpDue ? 'chip-btn-active' : ''}`}
            onClick={() => onFilterChange('followUpDue', !filters.followUpDue)}
          >
            Follow-up Due
          </button>

          {hasActiveFilters && (
            <button type="button" className="btn-link" onClick={onClearFilters}>
              Reset
            </button>
          )}
        </div>

        <div className="toolbar-actions">
          <div className="view-toggle" role="group" aria-label="View mode">
            <button
              type="button"
              className={viewMode === 'board' ? 'active' : ''}
              onClick={() => onViewModeChange('board')}
              title="Board view"
            >
              <LayoutGrid size={15} />
              <span>Board</span>
            </button>
            <button
              type="button"
              className={viewMode === 'list' ? 'active' : ''}
              onClick={() => onViewModeChange('list')}
              title="List view"
            >
              <List size={15} />
              <span>List</span>
            </button>
            <button
              type="button"
              className={viewMode === 'analytics' ? 'active' : ''}
              onClick={() => onViewModeChange('analytics')}
              title="Analytics view"
            >
              <BarChart3 size={15} />
              <span>Insights</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
