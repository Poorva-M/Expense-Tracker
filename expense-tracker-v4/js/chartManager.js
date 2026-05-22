// ================================
// chartManager.js — Doughnut chart
// ================================

const CATEGORY_COLORS = {
  Food:          '#c8f25a',
  Travel:        '#5af2c8',
  Shopping:      '#f25a8a',
  Health:        '#f2a45a',
  Entertainment: '#a45af2',
  Bills:         '#5a8af2',
  Other:         '#f2e45a',
};

const ChartManager = (() => {
  let instance = null;

  function getCategoryTotals(expenses) {
    const totals = {};
    expenses.forEach(e => {
      totals[e.category] = (totals[e.category] || 0) + e.amount;
    });
    return totals;
  }

  function render(expenses) {
    const canvas   = document.getElementById('chart');
    const emptyEl  = document.getElementById('chart-empty');
    const legendEl = document.getElementById('legend');

    const catTotals = getCategoryTotals(expenses);
    const labels    = Object.keys(catTotals);
    const data      = Object.values(catTotals);
    const colors    = labels.map(l => CATEGORY_COLORS[l] || '#888');

    if (labels.length === 0) {
      canvas.style.display = 'none';
      emptyEl.style.display = 'block';
      legendEl.innerHTML = '';
      if (instance) { instance.destroy(); instance = null; }
      return;
    }

    canvas.style.display = 'block';
    emptyEl.style.display = 'none';

    if (instance) instance.destroy();

    const total = data.reduce((a, b) => a + b, 0);

    instance = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: colors,
          borderWidth: 2,
          borderColor: '#18181c',
          hoverOffset: 8,
        }]
      },
      options: {
        cutout: '65%',
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: ctx => ` ₹${ctx.parsed.toLocaleString('en-IN')} — ${Math.round(ctx.parsed / total * 100)}%`
            }
          }
        }
      }
    });

    legendEl.innerHTML = labels.map((l, i) => `
      <div class="legend-item">
        <div class="legend-dot" style="background:${colors[i]}"></div>
        ${l}
      </div>
    `).join('');
  }

  return { render };
})();
