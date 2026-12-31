/**
 * Formats an ISO date string into a readable short date (e.g., "05 Jan 2027").
 * Uses UTC so dates stored as YYYY-MM-DDT00:00:00.000Z never shift by a day across timezones.
 */
export const formatDate = (isoDate) => {
  if (!isoDate) return '—';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '—';

  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
};

/**
 * Converts an ISO date string to YYYY-MM-DD format for <input type="date">.
 */
export const toInputDate = (isoDate) => {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
};

/**
 * Returns today's date in YYYY-MM-DD (UTC) as a convenient default for new tasks.
 */
export const getTodayInputDate = () => {
  return new Date().toISOString().slice(0, 10);
};

/**
 * Returns a concise human-friendly due status label (e.g., "3 days overdue", "Due today").
 */
export const getDueLabel = (isoDate, status) => {
  if (!isoDate || status === 'Completed') return null;

  const now = new Date();
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());

  const target = new Date(isoDate);
  if (Number.isNaN(target.getTime())) return null;

  const targetUtc = Date.UTC(target.getUTCFullYear(), target.getUTCMonth(), target.getUTCDate());
  const diffDays = Math.round((targetUtc - todayUtc) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    const abs = Math.abs(diffDays);
    return `${abs} ${abs === 1 ? 'day' : 'days'} overdue`;
  }
  if (diffDays === 0) return 'Due today';
  if (diffDays === 1) return 'Due tomorrow';
  if (diffDays <= 7) return `Due in ${diffDays} days`;
  return null;
};
