import { BookOpen, CheckSquare, LayoutDashboard, PlusCircle, X } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'tasks', label: 'My Tasks', icon: CheckSquare },
  { id: 'add', label: 'Add New Task', icon: PlusCircle },
];

const Sidebar = ({ activeView, onSelectView, totalTasks, isOpen, onClose }) => {
  const handleNavigate = (viewId) => {
    onSelectView(viewId);
    onClose();
  };

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Primary navigation">
        <div className="sidebar-brand">
          <div className="brand-group">
            <div className="brand-logo" aria-hidden="true">
              <BookOpen size={20} strokeWidth={2.2} />
            </div>
            <div>
              <h1 className="brand-title">StudyMate</h1>
              <p className="brand-subtitle">Task &amp; Assignment Tracker</p>
            </div>
          </div>

          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <span className="nav-section-label">Workspace</span>
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeView === id;
            return (
              <button
                key={id}
                id={`nav-${id}`}
                type="button"
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => handleNavigate(id)}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon size={18} strokeWidth={2} />
                <span>{label}</span>
                {id === 'tasks' && <span className="nav-badge">{totalTasks}</span>}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <strong>MERN Stack Tracker</strong>
          <span>Powered by MongoDB, Express &amp; React</span>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
