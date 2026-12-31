import { useCallback, useEffect, useState } from 'react';
import {
  createTask,
  deleteTask,
  fetchTasks,
  fetchTaskStats,
  getApiErrorMessage,
  updateTask,
} from '../services/taskApi';

const DEFAULT_STATS = {
  totalTasks: 0,
  pendingTasks: 0,
  inProgressTasks: 0,
  completedTasks: 0,
  overdueTasks: 0,
  completionRate: 0,
  subjects: [],
  subjectBreakdown: [],
  upcomingTasks: [],
};

export const INITIAL_FILTERS = {
  search: '',
  subject: 'All',
  status: 'All',
  priority: 'All',
  overdue: false,
  sort: 'dueDate',
};

/**
 * Custom hook that centralizes task data fetching, filtering, dashboard stats,
 * loading/error states, and CRUD mutations against the Express + MongoDB API.
 */
export const useTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [filters, setFilters] = useState(INITIAL_FILTERS);

  const [loadingTasks, setLoadingTasks] = useState(true);
  const [loadingStats, setLoadingStats] = useState(true);
  const [error, setError] = useState('');

  const loadTasks = useCallback(async (activeFilters) => {
    setLoadingTasks(true);
    setError('');
    try {
      const response = await fetchTasks(activeFilters);
      setTasks(response.data || []);
      setSubjects(response.subjects || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load tasks.'));
    } finally {
      setLoadingTasks(false);
    }
  }, []);

  const loadStats = useCallback(async () => {
    setLoadingStats(true);
    try {
      const response = await fetchTaskStats();
      setStats(response.data || DEFAULT_STATS);
    } catch (err) {
      setError((prev) => prev || getApiErrorMessage(err, 'Failed to load dashboard statistics.'));
    } finally {
      setLoadingStats(false);
    }
  }, []);

  // Fetch dashboard statistics on initial mount
  useEffect(() => {
    let isMounted = true;

    const initStats = async () => {
      try {
        const response = await fetchTaskStats();
        if (isMounted) {
          setStats(response.data || DEFAULT_STATS);
        }
      } catch (err) {
        if (isMounted) {
          setError((prev) => prev || getApiErrorMessage(err, 'Failed to load dashboard statistics.'));
        }
      } finally {
        if (isMounted) {
          setLoadingStats(false);
        }
      }
    };

    initStats();
    return () => {
      isMounted = false;
    };
  }, []);

  // Refetch tasks whenever filters change (short debounce for search typing)
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      loadTasks(filters);
    }, filters.search ? 220 : 0);

    return () => clearTimeout(timeoutId);
  }, [filters, loadTasks]);

  const refreshAll = useCallback(async () => {
    await Promise.all([loadTasks(filters), loadStats()]);
  }, [filters, loadTasks, loadStats]);

  const handleCreateTask = useCallback(
    async (payload) => {
      const result = await createTask(payload);
      await refreshAll();
      return result;
    },
    [refreshAll]
  );

  const handleUpdateTask = useCallback(
    async (id, updates) => {
      const result = await updateTask(id, updates);
      await refreshAll();
      return result;
    },
    [refreshAll]
  );

  const handleDeleteTask = useCallback(
    async (id) => {
      const result = await deleteTask(id);
      await refreshAll();
      return result;
    },
    [refreshAll]
  );

  const updateFilter = useCallback((key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(INITIAL_FILTERS);
  }, []);

  return {
    tasks,
    subjects,
    stats,
    filters,
    loadingTasks,
    loadingStats,
    error,
    setError,
    updateFilter,
    resetFilters,
    setFilters,
    refreshAll,
    createTask: handleCreateTask,
    updateTask: handleUpdateTask,
    deleteTask: handleDeleteTask,
  };
};
