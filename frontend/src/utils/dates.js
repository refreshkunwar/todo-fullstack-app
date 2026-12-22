// utils/dates.js - due dates are calendar days stored as midnight UTC, so they are
// always read back in UTC. Otherwise US time zones would show the day before.
export const toInputDate = (iso) => (iso ? iso.slice(0, 10) : '');

export const dateParts = (iso) => {
  const format = (options) => new Date(iso).toLocaleDateString('en-US', { timeZone: 'UTC', ...options });
  return {
    month: format({ month: 'short' }),
    day: format({ day: 'numeric' }),
    full: format({ weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' }),
  };
};

const localToday = () => {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

export const isOverdue = (task) =>
  Boolean(task.dueDate) && !task.isCompleted && toInputDate(task.dueDate) < localToday();
