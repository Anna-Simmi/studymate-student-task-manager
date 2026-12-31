import { Plus, RotateCcw, Search } from 'lucide-react';
import EmptyState from '../components/EmptyState';
import TaskCard from '../components/TaskCard';

const TasksPage = ({
  tasks,
  subjects,
  filters,
  loading,
  totalTasks,
  updatingTaskId,
  onFilterChange,
  onResetFilters,
  onEdit,
  onDelete,
  onStatusChange,
  onNavigateAdd,
}) => {
  const hasActiveFilters =
    Boolean(filters.search.trim()) ||
    filters.subject !== 'All' ||
    filters.status !== 'All' ||
    filters.priority !== 'All' ||
    Boolean(filters.overdue);

  return (
    <section aria-labelledby="tasks-heading">
      <div className="page-header">
        <div>
          <h2 id="tasks-heading" className="page-heading">
            My Tasks
          </h2>
          <p className="page-subtitle">
            Search, filter, update status, and manage all your academic assignments.
          </p>
        </div>

        <button
          id="tasks-add-btn"
          type="button"
          className="btn btn-primary"
          onClick={onNavigateAdd}
        >
          <Plus size={16} />
          <span>Add New Task</span>
        </button>
      </div>

      {/* Search & Filter Controls */}
      <div className="card filters-card">
        <div className="filters-grid">
          <div className="search-input-wrap">
            <Search size={16} className="search-icon" aria-hidden="true" />
            <input
              id="filter-search"
              type="text"
              className="form-control"
              placeholder="Search tasks by title..."
              value={filters.search}
              onChange={(e) => onFilterChange('search', e.target.value)}
              aria-label="Search tasks by title"
            />
          </div>

          <select
            id="filter-subject"
            className="form-control"
            value={filters.subject}
            onChange={(e) => onFilterChange('subject', e.target.value)}
            aria-label="Filter by subject"
          >
            <option value="All">All Subjects</option>
            {subjects.map((subject) => (
              <option key={subject} value={subject}>
                {subject}
              </option>
            ))}
          </select>

          <select
            id="filter-status"
            className="form-control"
            value={filters.status}
            onChange={(e) => onFilterChange('status', e.target.value)}
            aria-label="Filter by status"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

          <select
            id="filter-priority"
            className="form-control"
            value={filters.priority}
            onChange={(e) => onFilterChange('priority', e.target.value)}
            aria-label="Filter by priority"
          >
            <option value="All">All Priorities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <select
            id="filter-sort"
            className="form-control"
            value={filters.sort}
            onChange={(e) => onFilterChange('sort', e.target.value)}
            aria-label="Sort tasks"
          >
            <option value="dueDate">Due Date (Soonest)</option>
            <option value="dueDateDesc">Due Date (Latest)</option>
            <option value="newest">Newest Created</option>
            <option value="oldest">Oldest Created</option>
            <option value="title">Title (A–Z)</option>
          </select>
        </div>

        <div className="filters-footer">
          <label className="overdue-toggle" htmlFor="filter-overdue">
            <input
              id="filter-overdue"
              type="checkbox"
              checked={filters.overdue}
              onChange={(e) => onFilterChange('overdue', e.target.checked)}
            />
            <span>Show overdue tasks only</span>
          </label>

          <div className="results-summary">
            <span>
              Showing <strong>{tasks.length}</strong> {tasks.length === 1 ? 'task' : 'tasks'}
            </span>
            {hasActiveFilters && (
              <button
                id="clear-filters-btn"
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={onResetFilters}
              >
                <RotateCcw size={14} />
                <span>Clear Filters</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Task List */}
      {loading ? (
        <div className="card loading-state">
          <div className="spinner" aria-hidden="true" />
          <span>Fetching tasks from database...</span>
        </div>
      ) : tasks.length === 0 ? (
        <div className="card">
          <EmptyState
            title={hasActiveFilters || totalTasks > 0 ? 'No matching tasks found' : 'No tasks yet'}
            description={
              hasActiveFilters
                ? 'Try changing your search keyword or clearing active filters.'
                : 'Start organizing your coursework by creating your first assignment or study task.'
            }
            actionLabel={hasActiveFilters ? 'Clear Filters' : 'Add Your First Task'}
            onAction={hasActiveFilters ? onResetFilters : onNavigateAdd}
          />
        </div>
      ) : (
        <div className="task-list">
          {tasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              onEdit={onEdit}
              onDelete={onDelete}
              onStatusChange={onStatusChange}
              isUpdatingStatus={updatingTaskId === task._id}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default TasksPage;
