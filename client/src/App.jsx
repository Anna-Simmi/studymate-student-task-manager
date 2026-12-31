import { useCallback, useState } from 'react';
import { AlertCircle, Menu, X } from 'lucide-react';
import ConfirmModal from './components/ConfirmModal';
import Sidebar from './components/Sidebar';
import TaskForm from './components/TaskForm';
import Toast from './components/Toast';
import { INITIAL_FILTERS, useTasks } from './hooks/useTasks';
import AddTaskPage from './pages/AddTaskPage';
import DashboardPage from './pages/DashboardPage';
import TasksPage from './pages/TasksPage';
import { getApiErrorMessage } from './services/taskApi';

const VIEW_TITLES = {
  dashboard: 'Dashboard',
  tasks: 'My Tasks',
  add: 'Add New Task',
};

function App() {
  const [activeView, setActiveView] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [editingTask, setEditingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);
  const [updatingTaskId, setUpdatingTaskId] = useState(null);

  const [isSubmittingForm, setIsSubmittingForm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [formError, setFormError] = useState('');
  const [toast, setToast] = useState(null);

  const {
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
    createTask,
    updateTask,
    deleteTask,
  } = useTasks();

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  const handleNavigate = (view) => {
    setFormError('');
    setActiveView(view);
  };

  // Navigate from Dashboard stat cards directly to pre-filtered My Tasks view
  const handleQuickFilter = (partialFilters) => {
    setFilters({ ...INITIAL_FILTERS, ...partialFilters });
    setActiveView('tasks');
  };

  const handleCreateTask = async (payload) => {
    setIsSubmittingForm(true);
    setFormError('');
    try {
      await createTask(payload);
      showToast('Task added successfully.');
      setActiveView('tasks');
      return true;
    } catch (err) {
      const message = getApiErrorMessage(err, 'Could not create task.');
      setFormError(message);
      showToast(message, 'error');
      return false;
    } finally {
      setIsSubmittingForm(false);
    }
  };

  const handleEditSubmit = async (payload) => {
    if (!editingTask) return false;
    setIsSubmittingForm(true);
    setFormError('');
    try {
      await updateTask(editingTask._id, payload);
      setEditingTask(null);
      showToast('Task updated successfully.');
      return true;
    } catch (err) {
      const message = getApiErrorMessage(err, 'Could not update task.');
      setFormError(message);
      showToast(message, 'error');
      return false;
    } finally {
      setIsSubmittingForm(false);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    setUpdatingTaskId(taskId);
    try {
      await updateTask(taskId, { status: newStatus });
      showToast(`Task marked as ${newStatus}.`);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not update task status.'), 'error');
    } finally {
      setUpdatingTaskId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTask) return;
    setIsDeleting(true);
    try {
      await deleteTask(deletingTask._id);
      setDeletingTask(null);
      showToast('Task deleted successfully.');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not delete task.'), 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="app-shell">
      <Sidebar
        activeView={activeView}
        onSelectView={handleNavigate}
        totalTasks={stats.totalTasks}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              id="menu-toggle-btn"
              type="button"
              className="menu-toggle-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>
            <span className="topbar-title">{VIEW_TITLES[activeView]}</span>
          </div>
        </header>

        <main className="page-content">
          {error && (
            <div className="alert-banner" role="alert">
              <div className="alert-banner-content">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setError('')}
                aria-label="Dismiss error"
              >
                <X size={16} />
              </button>
            </div>
          )}

          {activeView === 'dashboard' && (
            <DashboardPage
              stats={stats}
              loading={loadingStats}
              onNavigate={handleNavigate}
              onQuickFilter={handleQuickFilter}
            />
          )}

          {activeView === 'tasks' && (
            <TasksPage
              tasks={tasks}
              subjects={subjects}
              filters={filters}
              loading={loadingTasks}
              totalTasks={stats.totalTasks}
              updatingTaskId={updatingTaskId}
              onFilterChange={updateFilter}
              onResetFilters={resetFilters}
              onEdit={(task) => {
                setFormError('');
                setEditingTask(task);
              }}
              onDelete={(task) => setDeletingTask(task)}
              onStatusChange={handleStatusChange}
              onNavigateAdd={() => handleNavigate('add')}
            />
          )}

          {activeView === 'add' && (
            <AddTaskPage
              subjectSuggestions={subjects}
              onCreate={handleCreateTask}
              onCancel={() => handleNavigate('tasks')}
              isSubmitting={isSubmittingForm}
              serverError={formError}
            />
          )}
        </main>
      </div>

      {/* Edit Task Modal */}
      {editingTask && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-modal-title"
        >
          <div className="modal-card">
            <div className="modal-header">
              <h3 id="edit-modal-title" className="modal-title">
                Edit Task
              </h3>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setEditingTask(null);
                  setFormError('');
                }}
                disabled={isSubmittingForm}
                aria-label="Close edit modal"
              >
                <X size={18} />
              </button>
            </div>

            <div className="modal-body">
              <TaskForm
                key={editingTask._id}
                idPrefix="edit-task-form"
                initialData={editingTask}
                subjectSuggestions={subjects}
                submitLabel="Save Changes"
                cancelLabel="Cancel"
                onSubmit={handleEditSubmit}
                onCancel={() => {
                  setEditingTask(null);
                  setFormError('');
                }}
                isSubmitting={isSubmittingForm}
                serverError={formError}
              />
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deletingTask)}
        title="Delete Task"
        message={
          deletingTask
            ? `Are you sure you want to delete "${deletingTask.title}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Task"
        cancelLabel="Keep Task"
        isDanger
        isSubmitting={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingTask(null)}
      />

      {/* Toast Feedback */}
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}

export default App;
