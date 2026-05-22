// ================================
// ui.js — DOM rendering helpers
// ================================

const UI = (() => {

  function formatINR(amount) {
    return '₹' + amount.toLocaleString('en-IN', { minimumFractionDigits: 2 });
  }

  function formatDate(isoString) {
    if (!isoString) return '';
    const d = new Date(isoString);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function renderWelcome(user) {
    document.getElementById('user-avatar').textContent = user.name.charAt(0).toUpperCase();
    document.getElementById('user-name-display').textContent = user.name;
    document.getElementById('welcome-name').textContent = user.name.split(' ')[0];

    const now = new Date();
    document.getElementById('today-date').innerHTML =
      now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }

  function renderStats(expenses) {
    const total = expenses.reduce((s, e) => s + e.amount, 0);
    const avg   = expenses.length ? total / expenses.length : 0;

    document.getElementById('total').textContent = formatINR(total);
    document.getElementById('count').textContent = expenses.length;
    document.getElementById('avg').textContent   = formatINR(avg);

    const catTotals = {};
    expenses.forEach(e => { catTotals[e.category] = (catTotals[e.category] || 0) + e.amount; });
    const top = Object.entries(catTotals).sort((a, b) => b[1] - a[1])[0];
    document.getElementById('top-cat').textContent = top ? top[0] : '—';
  }

  function renderList(expenses, onDelete) {
    const list     = document.getElementById('list');
    const emptyMsg = document.getElementById('empty-msg');
    list.innerHTML = '';

    if (!expenses || expenses.length === 0) {
      emptyMsg.style.display = 'block';
      return;
    }
    emptyMsg.style.display = 'none';

    expenses.forEach(exp => {
      const color = CATEGORY_COLORS[exp.category] || '#888';
      const li = document.createElement('li');
      li.className = 'expense-item';
      li.innerHTML = `
        <div class="expense-left">
          <div class="category-dot" style="background:${color}"></div>
          <div>
            <div class="expense-name">${exp.desc}</div>
            <div class="expense-meta">${exp.category} · ${formatDate(exp.date)}</div>
          </div>
        </div>
        <div class="expense-right">
          <div class="expense-amount">${formatINR(exp.amount)}</div>
          <button class="del-btn" title="Delete">✕</button>
        </div>
      `;
      li.querySelector('.del-btn').addEventListener('click', () => onDelete(exp.id));
      list.appendChild(li);
    });
  }

  function shakeInput(id) {
    const el = document.getElementById(id);
    el.style.borderColor = 'var(--accent3)';
    setTimeout(() => { el.style.borderColor = ''; }, 800);
  }

  function clearForm() {
    document.getElementById('desc').value = '';
    document.getElementById('amount').value = '';
    document.getElementById('category').selectedIndex = 0;
    // Reset date to today
    document.getElementById('date').value = new Date().toISOString().split('T')[0];
  }

  return { renderWelcome, renderStats, renderList, shakeInput, clearForm };
})();
