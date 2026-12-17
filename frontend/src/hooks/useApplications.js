import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createApplication,
  deleteApplication,
  fetchApplications,
  fetchApplicationStats,
  fetchHealth,
  updateApplication,
  updateApplicationStatus,
} from '../api/applicationsApi.js';

export const INITIAL_FILTERS = {
  search: '',
  status: 'All',
  workMode: 'All',
  priority: 'All',
  sort: 'newest',
  followUpDue: false,
};

/**
 * Encapsulates dashboard filtering, loading state, race protection,
 * and CRUD mutations for job applications.
 */
export function useApplications({ onToast }) {
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState(null);
  const [dbConnected, setDbConnected] = useState(true);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const requestSeqRef = useRef(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(filters.search);
    }, 250);
    return () => clearTimeout(timer);
  }, [filters.search]);

  const loadDashboard = useCallback(async () => {
    const currentSeq = ++requestSeqRef.current;
    setIsLoading(true);
    setLoadError('');
    try {
      const [listRes, statsRes, healthRes] = await Promise.all([
        fetchApplications({
          search: debouncedSearch,
          status: filters.status,
          workMode: filters.workMode,
          priority: filters.priority,
          sort: filters.sort,
          followUpDue: filters.followUpDue,
        }),
        fetchApplicationStats(),
        fetchHealth().catch(() => ({ database: 'disconnected' })),
      ]);

      if (currentSeq !== requestSeqRef.current) return;
      setApplications(listRes.data || []);
      setStats(statsRes.data || null);
      setDbConnected(healthRes?.database === 'connected');
    } catch (err) {
      if (currentSeq !== requestSeqRef.current) return;
      setDbConnected(false);
      setLoadError(err.message || 'Could not load applications from the server.');
    } finally {
      if (currentSeq === requestSeqRef.current) {
        setIsLoading(false);
      }
    }
  }, [
    debouncedSearch,
    filters.status,
    filters.workMode,
    filters.priority,
    filters.sort,
    filters.followUpDue,
  ]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const updateFilter = useCallback((field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters(INITIAL_FILTERS);
    setDebouncedSearch('');
  }, []);

  const saveApplication = useCallback(
    async (editingId, payload) => {
      setIsSubmitting(true);
      try {
        if (editingId) {
          await updateApplication(editingId, payload);
          onToast(`Updated ${payload.company} application`);
        } else {
          await createApplication(payload);
          onToast(`Added ${payload.company} to your pipeline`);
        }
        await loadDashboard();
      } catch (err) {
        onToast(err.message || 'Unable to save application', 'error');
        throw err;
      } finally {
        setIsSubmitting(false);
      }
    },
    [loadDashboard, onToast]
  );

  const changeApplicationStatus = useCallback(
    async (id, status, note = '') => {
      try {
        const res = await updateApplicationStatus(id, status, note);
        onToast(`Moved application to ${status}`);
        await loadDashboard();
        return res.data;
      } catch (err) {
        onToast(err.message || 'Failed to update status', 'error');
        return null;
      }
    },
    [loadDashboard, onToast]
  );

  const removeApplication = useCallback(
    async (app) => {
      setIsDeleting(true);
      try {
        await deleteApplication(app._id);
        onToast(`Deleted ${app.company} application`);
        await loadDashboard();
        return true;
      } catch (err) {
        onToast(err.message || 'Failed to delete application', 'error');
        return false;
      } finally {
        setIsDeleting(false);
      }
    },
    [loadDashboard, onToast]
  );

  const hasFilters =
    Boolean(filters.search) ||
    filters.status !== 'All' ||
    filters.workMode !== 'All' ||
    filters.priority !== 'All' ||
    filters.followUpDue;

  return {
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
  };
}
