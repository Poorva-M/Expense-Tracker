// ================================
// storage.js — Per-user expense storage
// ================================

const Storage = (() => {

  function _key(username) {
    return `et_expenses_${username}`;
  }

  function getAll() {
    const user = Auth.currentUser();
    if (!user) return [];
    try {
      return JSON.parse(localStorage.getItem(_key(user.username)) || '[]');
    } catch {
      return [];
    }
  }

  function saveAll(expenses) {
    const user = Auth.currentUser();
    if (!user) return;
    localStorage.setItem(_key(user.username), JSON.stringify(expenses));
  }

  function add(expense) {
    const expenses = getAll();
    expenses.unshift(expense);
    saveAll(expenses);
  }

  function remove(id) {
    const expenses = getAll().filter(e => e.id !== id);
    saveAll(expenses);
  }

  function clear() {
    const user = Auth.currentUser();
    if (!user) return;
    localStorage.removeItem(_key(user.username));
  }

  return { getAll, add, remove, clear };
})();
