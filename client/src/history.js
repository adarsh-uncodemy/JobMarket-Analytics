// Check history, kept in this browser (localStorage). Each browser has its own history.
const KEY = 'jm_check_history';
const MAX = 50;

export function loadHistory() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(v) ? v : [];
  } catch (e) { return []; }
}

function write(list) {
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* storage blocked or full */ }
}

// called after a successful "Check market" click; a check with no filter chosen is not saved
export function saveCheck(filters, result) {
  if (!Object.keys(filters).some((k) => filters[k])) return;
  const entry = {
    id: Date.now() + '-' + Math.floor(Math.random() * 100000),
    time: new Date().toISOString(),
    filters: { role: filters.role || '', city: filters.city || '', skill: filters.skill || '', experience: filters.experience || '', mode: filters.mode || '' },
    total: result.total,
    avgSalary: result.avgSalary,
  };
  write([entry].concat(loadHistory()).slice(0, MAX));
}

export function removeCheck(id) { write(loadHistory().filter((x) => x.id !== id)); }
export function clearHistory() { write([]); }
