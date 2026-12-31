import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  Loader,
  Plus,
} from 'lucide-react';
import EmptyState from '../components/EmptyState';
import StatCard from '../components/StatCard';
import { formatDate, getDueLabel } from '../utils/dateUtils';

const STATUS_BADGE = {
  Pending: 'badge-status-pending',
  'In Progress': 'badge-status-in-progress',
  Completed: 'badge-status-completed',
};

const DashboardPage = ({ stats, loading, onNavigate, onQuickFilter }) => {
  if (loading && stats.totalTasks === 0) {
    return (
      <div className="loading-state">
        <div className="spinner" aria-hidden="true" />
        <span>Loading your academic dashboard...</span>
      </div>
    );
  }

  return (
    <section aria-labelledby="dashboard-heading">
      <div className="page-header">
        <div>
          <h2 id="dashboard-heading" className="page-heading">
            Academic Overview
          </h2>
          <p className="page-subtitle">
            Monitor assignments, progress, and upcoming deadlines from your live database.
          </p>
        </div>

        <button
          id="dashboard-add-task-btn"
          type="button"
          className="btn btn-primary"
          onClick={() => onNavigate('add')}
        >
          <Plus size={16} />
          <span>Add New Task</span>
        </button>
      </div>

      {/* 5 Core Statistics Cards */}
      <div className="stats-grid">
        <StatCard
          label="Total Tasks"
          value={stats.totalTasks}
          meta="All assignments tracked"
          icon={ClipboardList}
          tone="blue"
          onClick={() => onQuickFilter({ status: 'All', overdue: false })}
        />
        <StatCard
          label="Pending"
          value={stats.pendingTasks}
          meta="Waiting to be started"
          icon={Clock}
          tone="amber"
          onClick={() => onQuickFilter({ status: 'Pending', overdue: false })}
        />
        <StatCard
          label="In Progress"
          value={stats.inProgressTasks}
          meta="Currently working on"
          icon={Loader}
          tone="sky"
          onClick={() => onQuickFilter({ status: 'In Progress', overdue: false })}
        />
        <StatCard
          label="Completed"
          value={stats.completedTasks}
          meta={`${stats.completionRate}% completion rate`}
          icon={CheckCircle2}
          tone="green"
          onClick={() => onQuickFilter({ status: 'Completed', overdue: false })}
        />
        <StatCard
          label="Overdue"
          value={stats.overdueTasks}
          meta={stats.overdueTasks > 0 ? 'Needs attention' : 'All caught up'}
          icon={AlertTriangle}
          tone="red"
          onClick={() => onQuickFilter({ status: 'All', overdue: true })}
        />
      </div>

      {/* Completion Progress Bar */}
      <div className="card progress-summary">
        <div className="progress-info">
          <div className="progress-header">
            <strong>Overall Completion Progress</strong>
            <span>{stats.completionRate}%</span>
          </div>
          <div className="progress-track" role="progressbar" aria-valuenow={stats.completionRate} aria-valuemin={0} aria-valuemax={100}>
            <div className="progress-fill" style={{ width: `${stats.completionRate}%` }} />
          </div>
        </div>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => onNavigate('tasks')}
        >
          <span>View All Tasks</span>
          <ArrowRight size={14} />
        </button>
      </div>

      {/* Lower Two-Column Summary */}
      <div className="dashboard-grid">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Upcoming Deadlines</h3>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onQuickFilter({ status: 'All', overdue: false })}
            >
              See all
            </button>
          </div>

          {stats.upcomingTasks.length === 0 ? (
            <EmptyState
              title="No pending deadlines"
              description={
                stats.totalTasks === 0
                  ? 'Add your first assignment or study task to start tracking deadlines.'
                  : 'Great work! All your current tasks are completed.'
              }
              actionLabel={stats.totalTasks === 0 ? 'Add New Task' : undefined}
              onAction={stats.totalTasks === 0 ? () => onNavigate('add') : undefined}
            />
          ) : (
            <div className="upcoming-list">
              {stats.upcomingTasks.map((task) => {
                const dueLabel = getDueLabel(task.dueDate, task.status);
                return (
                  <div key={task._id} className="upcoming-item">
                    <div className="upcoming-item-info">
                      <p className="upcoming-item-title">{task.title}</p>
                      <div className="upcoming-item-meta">
                        <span>{task.subject}</span>
                        <span className={`meta-item ${task.isOverdue ? 'overdue-text' : ''}`}>
                          <Calendar size={13} aria-hidden="true" />
                          {formatDate(task.dueDate)}
                          {dueLabel ? ` · ${dueLabel}` : ''}
                        </span>
                      </div>
                    </div>

                    <div className="upcoming-item-right">
                      {task.isOverdue && <span className="badge badge-overdue">Overdue</span>}
                      <span className={`badge ${STATUS_BADGE[task.status] || 'badge-status-pending'}`}>
                        {task.status}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Progress by Subject</h3>
          </div>
          <div className="card-body">
            {stats.subjectBreakdown.length === 0 ? (
              <EmptyState
                title="No subjects yet"
                description="Subjects will appear automatically as you add tasks."
              />
            ) : (
              <div className="subject-list">
                {stats.subjectBreakdown.map((item) => {
                  const pct = item.total > 0 ? Math.round((item.completed / item.total) * 100) : 0;
                  return (
                    <div key={item.subject}>
                      <div className="subject-row-top">
                        <span className="subject-name">{item.subject}</span>
                        <span className="subject-count">
                          {item.completed}/{item.total} done ({pct}%)
                        </span>
                      </div>
                      <div className="subject-track">
                        <div className="subject-fill" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default DashboardPage;
