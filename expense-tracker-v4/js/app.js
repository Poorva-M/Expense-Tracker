// ================================
// app.js — Dashboard logic
// ================================

// Set today's date as default in date input
document.getElementById('date').value = new Date().toISOString().split('T')[0];

// Init welcome section
const currentUser = Auth.currentUser();
if (currentUser) UI.renderWelcome(currentUser);

// ================================
// Render everything
// ================================
function render(filtered) {
  const all = Storage.getAll();
  const toDisplay = filtered !== undefined ? filtered : all;

  UI.renderStats(all);          // Stats always reflect full data
  UI.renderList(toDisplay, handleDelete);
  ChartManager.render(all);     // Chart also shows full data
}

// ================================
// Add expense
// ================================
function handleAdd() {
  const desc     = document.getElementById('desc').value.trim();
  const amount   = parseFloat(document.getElementById('amount').value);
  const category = document.getElementById('category').value;
  const date     = document.getElementById('date').value || new Date().toISOString();

  if (!desc)             { UI.shakeInput('desc');   return; }
  if (!amount || amount <= 0) { UI.shakeInput('amount'); return; }

  Storage.add({
    id: Date.now(),
    desc,
    amount,
    category,
    date: date ? new Date(date).toISOString() : new Date().toISOString(),
  });

  UI.clearForm();
  render();
}

// ================================
// Delete expense
// ================================
function handleDelete(id) {
  Storage.remove(id);
  render();
}

// ================================
// Clear all
// ================================
function handleClearAll() {
  if (!confirm('Delete ALL expenses? This cannot be undone.')) return;
  Storage.clear();
  render();
}

// ================================
// Filters & Sorting
// ================================
function applyFilters() {
  const cat  = document.getElementById('filter-cat').value;
  const sort = document.getElementById('filter-sort').value;

  let expenses = Storage.getAll();

  if (cat !== 'all') {
    expenses = expenses.filter(e => e.category === cat);
  }

  expenses = expenses.slice().sort((a, b) => {
    if (sort === 'newest')  return new Date(b.date) - new Date(a.date);
    if (sort === 'oldest')  return new Date(a.date) - new Date(b.date);
    if (sort === 'highest') return b.amount - a.amount;
    if (sort === 'lowest')  return a.amount - b.amount;
    return 0;
  });

  render(expenses);
}

// ================================
// Event listeners
// ================================
document.getElementById('add-btn').addEventListener('click', handleAdd);

['desc', 'amount'].forEach(id => {
  document.getElementById(id).addEventListener('keydown', e => {
    if (e.key === 'Enter') handleAdd();
  });
});

// ================================
// Initial render
// ================================
render();
