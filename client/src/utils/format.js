export const CATEGORIES = ['Cooked Meal', 'Bakery', 'Fruits & Vegetables', 'Packaged Food', 'Dairy', 'Other'];
export const UNITS = ['kg', 'plates', 'packets', 'litres', 'pieces'];
export const DONATION_STATUSES = ['Available', 'Requested', 'Accepted', 'Completed', 'Expired'];

export const CATEGORY_EMOJI = {
  'Cooked Meal': '🍛', Bakery: '🥖', 'Fruits & Vegetables': '🥦', 'Packaged Food': '📦', Dairy: '🥛', Other: '🍽️',
};

export const formatDateTime = (d) =>
  d ? new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '—';

export const timeLeft = (bestBefore) => {
  const ms = new Date(bestBefore) - Date.now();
  if (ms <= 0) return 'Expired';
  const mins = Math.floor(ms / 60000);
  if (mins < 60) return `${mins} min left`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 48) return `${hrs} hr left`;
  return `${Math.floor(hrs / 24)} days left`;
};

// Date -> value for <input type="datetime-local"> (local time)
export const toInputValue = (date) => {
  const d = new Date(date);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
