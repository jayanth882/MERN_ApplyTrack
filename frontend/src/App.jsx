import { useCallback, useEffect, useState } from 'react';
import { Plus, RefreshCw } from 'lucide-react';
import AnalyticsView from './components/AnalyticsView';
import ApplicationBoard from './components/ApplicationBoard';
import ApplicationDetailModal from './components/ApplicationDetailModal';
import ApplicationFormModal from './components/ApplicationFormModal';
import ApplicationTable from './components/ApplicationTable';
import ConfirmDeleteModal from './components/ConfirmDeleteModal';
import FilterBar from './components/FilterBar';
import Sidebar from './components/Sidebar';
import StatsCards from './components/StatsCards';
import Toast from './components/Toast';
import { useApplications } from './hooks/useApplications';

export default function App() {
  const [viewMode, setViewMode] = useState('board');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [selectedApp, setSelectedApp] = useState(null);
  const [deletingApp, setDeletingApp] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const {
    applications,
    stats,
    dbConnected,
    filters,
    hasFilters,
    isLoading,
    loadError,
    isSubmitting,
    isDeleting,
    loadDashboard,
    updateFilter,
    clearFilters,
    saveApplication,
    changeApplicationStatus,
    removeApplication,
  } = useApplications({ onToast: showToast });

  const handleOpenCreate = () => {
    setEditingApp(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (app) => {
    setSelectedApp(null);
    setEditingApp(app);
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (payload) => {
    await saveApplication(editingApp?._id, payload);
    setIsFormOpen(false);
    setEditingApp(null);
  };

  const handleStatusChange = async (id, status, note = '') => {
    const updated = await changeApplicationStatus(id, status, note);
    if (updated && selectedApp && selectedApp._id === id) {
      setSelectedApp(updated);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingApp) return;
    const ok = await removeApplication(deletingApp);
    if (ok) {
      if (selectedApp && selectedApp._id === deletingApp._id) {
        setSelectedApp(null);
      }
      setDeletingApp(null);
    }
  };

  const pageTitle =
    viewMode === 'analytics'
      ? 'Analytics & Insights'
      : filters.followUpDue
        ? 'Due Follow-Ups'
        : viewMode === 'list'
          ? 'All Applications'
          : 'Pipeline Board';

  const pageSubtitle =
    viewMode === 'analytics'
      ? 'Monitor your conversion funnel, work mode mix, and scheduled follow-ups.'
      : 'Track interviews, salary ranges, and next follow-ups across every opportunity.';

  return (
    <div className="workspace-layout">
      <Sidebar
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        filters={filters}
        onFilterChange={updateFilter}
        stats={stats}
        dbConnected={dbConnected}
      />

      <div className="workspace-main">
        <header className="topbar">
          <div className="topbar-titles">
            <h1>{pageTitle}</h1>
            <p>{pageSubtitle}</p>
          </div>

          <div className="topbar-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={loadDashboard}
              disabled={isLoading}
              title="Refresh data"
            >
              <RefreshCw size={15} className={isLoading ? 'spin' : ''} />
              <span>Refresh</span>
            </button>

            <button type="button" className="btn btn-primary" onClick={handleOpenCreate}>
              <Plus size={16} />
              <span>Add Application</span>
            </button>
          </div>
        </header>

        <main className="workspace-content">
          <StatsCards
            stats={stats}
            followUpDueOnly={filters.followUpDue}
            onToggleFollowUpDue={() =>
              updateFilter('followUpDue', !filters.followUpDue)
            }
          />

          <FilterBar
            filters={filters}
            onFilterChange={updateFilter}
            onClearFilters={clearFilters}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
          />

          {loadError ? (
            <div className="state-card state-error">
              <h3>Unable to connect to the ApplyTrack API</h3>
              <p>{loadError}</p>
              <button type="button" className="btn btn-primary" onClick={loadDashboard}>
                Retry Connection
              </button>
            </div>
          ) : isLoading && applications.length === 0 ? (
            <div className="state-card">
              <p>Loading your job applications...</p>
            </div>
          ) : applications.length === 0 ? (
            <div className="state-card">
              <h3>
                {hasFilters
                  ? 'No applications match your current filters'
                  : 'No job applications tracked yet'}
              </h3>
              <p>
                {hasFilters
                  ? 'Try clearing or adjusting your search and filter criteria.'
                  : 'Add your first application to start tracking stages, salaries, and follow-ups.'}
              </p>
              {hasFilters ? (
                <button type="button" className="btn btn-secondary" onClick={clearFilters}>
                  Reset Filters
                </button>
              ) : (
                <button type="button" className="btn btn-primary" onClick={handleOpenCreate}>
                  Add First Application
                </button>
              )}
            </div>
          ) : viewMode === 'analytics' ? (
            <AnalyticsView
              applications={applications}
              stats={stats}
              onSelect={setSelectedApp}
            />
          ) : viewMode === 'board' ? (
            <ApplicationBoard
              applications={applications}
              onSelect={setSelectedApp}
              onEdit={handleOpenEdit}
              onDelete={setDeletingApp}
              onStatusChange={handleStatusChange}
            />
          ) : (
            <ApplicationTable
              applications={applications}
              onSelect={setSelectedApp}
              onEdit={handleOpenEdit}
              onDelete={setDeletingApp}
              onStatusChange={handleStatusChange}
            />
          )}
        </main>
      </div>

      <ApplicationFormModal
        isOpen={isFormOpen}
        initialData={editingApp}
        onClose={() => {
          setIsFormOpen(false);
          setEditingApp(null);
        }}
        onSubmit={handleFormSubmit}
        isSubmitting={isSubmitting}
      />

      <ApplicationDetailModal
        application={selectedApp}
        onClose={() => setSelectedApp(null)}
        onEdit={handleOpenEdit}
        onDelete={(app) => {
          setSelectedApp(null);
          setDeletingApp(app);
        }}
        onStatusChange={handleStatusChange}
      />

      <ConfirmDeleteModal
        application={deletingApp}
        onCancel={() => setDeletingApp(null)}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
