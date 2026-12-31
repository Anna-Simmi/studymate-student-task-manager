const StatCard = ({ label, value, meta, icon: Icon, tone = 'blue', onClick }) => {
  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      className={`stat-card ${onClick ? 'clickable' : ''}`}
      onClick={onClick}
    >
      <div className="stat-card-top">
        <span className="stat-label">{label}</span>
        {Icon && (
          <span className={`stat-icon ${tone}`} aria-hidden="true">
            <Icon size={18} strokeWidth={2} />
          </span>
        )}
      </div>
      <div className="stat-value">{value}</div>
      {meta && <span className="stat-meta">{meta}</span>}
    </Tag>
  );
};

export default StatCard;
