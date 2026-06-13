/* ===========================================================
   Expense & Budget Visualizer — Application Logic
   =========================================================== */

(function () {
  'use strict';

  // ─── Constants ───────────────────────────────────────────
  const STORAGE_KEY = 'budgetlens_transactions';
  const LIMIT_KEY   = 'budgetlens_limit';

  const CATEGORIES = {
    food:      { label: 'Food',      icon: '🍔', color: '#f59e0b' },
    transport: { label: 'Transport', icon: '🚗', color: '#3b82f6' },
    fun:       { label: 'Fun',       icon: '🎮', color: '#ec4899' },
  };

  const CATEGORY_ORDER = ['food', 'transport', 'fun'];

  const MONTH_NAMES = [
    'January','February','March','April','May','June',
    'July','August','September','October','November','December',
  ];

  // ─── DOM References ──────────────────────────────────────
  const dom = {
    form:           document.getElementById('expense-form'),
    inputName:      document.getElementById('item-name'),
    inputAmount:    document.getElementById('item-amount'),
    inputCategory:  document.getElementById('item-category'),
    balanceAmount:  document.getElementById('balance-amount'),
    limitInput:     document.getElementById('spending-limit'),
    limitWarning:   document.getElementById('limit-warning'),
    statFood:       document.getElementById('stat-food'),
    statTransport:  document.getElementById('stat-transport'),
    statFun:        document.getElementById('stat-fun'),
    chartCanvas:    document.getElementById('expense-chart'),
    chartEmpty:     document.getElementById('chart-empty'),
    txList:         document.getElementById('transactions-list'),
    txEmpty:        document.getElementById('tx-empty'),
    sortTabs:       document.getElementById('sort-tabs'),
    summaryGrid:    document.getElementById('summary-grid'),
    summaryEmpty:   document.getElementById('summary-empty'),
    toastContainer: document.getElementById('toast-container'),
  };

  // ─── State ───────────────────────────────────────────────
  let transactions = [];
  let currentSort  = 'date';
  let chartInstance = null;

  // ─── Persistence ─────────────────────────────────────────
  function loadTransactions() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      transactions = raw ? JSON.parse(raw) : [];
    } catch {
      transactions = [];
    }
  }

  function saveTransactions() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  }

  function loadLimit() {
    const saved = localStorage.getItem(LIMIT_KEY);
    if (saved !== null) dom.limitInput.value = saved;
  }

  function saveLimit() {
    const val = dom.limitInput.value.trim();
    if (val) {
      localStorage.setItem(LIMIT_KEY, val);
    } else {
      localStorage.removeItem(LIMIT_KEY);
    }
  }

  // ─── Helpers ─────────────────────────────────────────────
  function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function formatCurrency(n) {
    return '$' + Number(n).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  function getCategoryTotals() {
    const totals = { food: 0, transport: 0, fun: 0 };
    for (const tx of transactions) {
      if (totals[tx.category] !== undefined) {
        totals[tx.category] += tx.amount;
      }
    }
    return totals;
  }

  function getTotal() {
    return transactions.reduce((sum, tx) => sum + tx.amount, 0);
  }

  // ─── Toast Notifications ────────────────────────────────
  function showToast(message, type = 'success') {
    const el = document.createElement('div');
    el.className = `toast toast--${type}`;
    const icons = { success: '✅', error: '❌', warning: '⚠️' };
    el.innerHTML = `<span>${icons[type] || ''}</span> ${message}`;
    dom.toastContainer.appendChild(el);
    setTimeout(() => {
      el.classList.add('removing');
      el.addEventListener('animationend', () => el.remove());
    }, 2500);
  }

  // ─── Render: Balance & Stats ─────────────────────────────
  function renderBalance() {
    const total = getTotal();
    dom.balanceAmount.textContent = formatCurrency(total);

    // Bump animation
    dom.balanceAmount.classList.remove('bump');
    void dom.balanceAmount.offsetWidth; // reflow
    dom.balanceAmount.classList.add('bump');

    // Category stats
    const totals = getCategoryTotals();
    dom.statFood.textContent      = formatCurrency(totals.food);
    dom.statTransport.textContent = formatCurrency(totals.transport);
    dom.statFun.textContent       = formatCurrency(totals.fun);

    // Limit warning
    checkLimit(total);
  }

  function checkLimit(total) {
    const limit = parseFloat(dom.limitInput.value);
    if (!isNaN(limit) && limit > 0 && total > limit) {
      dom.limitWarning.classList.add('visible');
    } else {
      dom.limitWarning.classList.remove('visible');
    }
  }

  // ─── Render: Chart ───────────────────────────────────────
  function renderChart() {
    const totals = getCategoryTotals();
    const hasData = Object.values(totals).some(v => v > 0);

    dom.chartEmpty.style.display  = hasData ? 'none' : 'flex';
    dom.chartCanvas.style.display = hasData ? 'block' : 'none';

    if (!hasData) {
      if (chartInstance) { chartInstance.destroy(); chartInstance = null; }
      return;
    }

    const labels = CATEGORY_ORDER.map(c => CATEGORIES[c].icon + ' ' + CATEGORIES[c].label);
    const data   = CATEGORY_ORDER.map(c => totals[c]);
    const colors = CATEGORY_ORDER.map(c => CATEGORIES[c].color);

    if (chartInstance) {
      chartInstance.data.datasets[0].data = data;
      chartInstance.update('active');
      return;
    }

    chartInstance = new Chart(dom.chartCanvas, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: colors,
          borderColor: 'rgba(10,14,26,0.8)',
          borderWidth: 3,
          hoverOffset: 14,
          borderRadius: 6,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        cutout: '62%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: '#94a3b8',
              font: { family: "'Inter', sans-serif", size: 12, weight: 500 },
              padding: 16,
              usePointStyle: true,
              pointStyleWidth: 10,
            },
          },
          tooltip: {
            backgroundColor: 'rgba(17,24,39,0.95)',
            titleFont: { family: "'Inter', sans-serif", size: 13, weight: 600 },
            bodyFont:  { family: "'Inter', sans-serif", size: 12 },
            padding: 12,
            cornerRadius: 10,
            displayColors: true,
            callbacks: {
              label: function (ctx) {
                const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
                const pct = total > 0 ? ((ctx.parsed / total) * 100).toFixed(1) : 0;
                return ` ${formatCurrency(ctx.parsed)}  (${pct}%)`;
              },
            },
          },
        },
        animation: {
          animateRotate: true,
          animateScale: true,
          duration: 600,
          easing: 'easeOutQuart',
        },
      },
    });
  }

  // ─── Render: Transactions ────────────────────────────────
  function getSortedTransactions() {
    const list = [...transactions];
    switch (currentSort) {
      case 'amount':
        list.sort((a, b) => b.amount - a.amount);
        break;
      case 'category':
        list.sort((a, b) => a.category.localeCompare(b.category) || b.amount - a.amount);
        break;
      case 'date':
      default:
        list.sort((a, b) => b.timestamp - a.timestamp);
        break;
    }
    return list;
  }

  function renderTransactions() {
    const sorted = getSortedTransactions();
    dom.txEmpty.style.display = sorted.length ? 'none' : 'block';

    // Remove existing items (keep the empty-state li)
    dom.txList.querySelectorAll('.tx-item').forEach(el => el.remove());

    const limit = parseFloat(dom.limitInput.value) || Infinity;
    const perItemLimit = limit / Math.max(transactions.length, 1);

    const fragment = document.createDocumentFragment();

    for (const tx of sorted) {
      const li = document.createElement('li');
      li.className = 'tx-item';
      li.dataset.id = tx.id;

      const cat = CATEGORIES[tx.category] || CATEGORIES.food;
      const dateStr = new Date(tx.timestamp).toLocaleDateString('en-US', {
        month: 'short', day: 'numeric',
      });

      // Highlight if this single item is over the average per-item limit
      if (tx.amount > perItemLimit && limit !== Infinity) {
        li.classList.add('over-limit');
      }

      li.innerHTML = `
        <div class="tx-item__cat-icon tx-item__cat-icon--${tx.category}">${cat.icon}</div>
        <div class="tx-item__info">
          <p class="tx-item__name">${escapeHTML(tx.name)}</p>
          <p class="tx-item__meta">
            <span class="tx-item__cat-tag tx-item__cat-tag--${tx.category}">${cat.label}</span>
            <span>${dateStr}</span>
          </p>
        </div>
        <span class="tx-item__amount">${formatCurrency(tx.amount)}</span>
        <button class="tx-item__delete" data-id="${tx.id}" aria-label="Delete transaction" title="Delete">🗑️</button>
      `;

      fragment.appendChild(li);
    }

    dom.txList.appendChild(fragment);
  }

  function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // ─── Render: Monthly Summary ─────────────────────────────
  function renderMonthlySummary() {
    if (transactions.length === 0) {
      dom.summaryEmpty.style.display = 'block';
      dom.summaryGrid.querySelectorAll('.summary-month').forEach(el => el.remove());
      return;
    }

    dom.summaryEmpty.style.display = 'none';
    dom.summaryGrid.querySelectorAll('.summary-month').forEach(el => el.remove());

    // Group by month-year
    const groups = {};
    for (const tx of transactions) {
      const d = new Date(tx.timestamp);
      const key = `${d.getFullYear()}-${String(d.getMonth()).padStart(2, '0')}`;
      if (!groups[key]) {
        groups[key] = { year: d.getFullYear(), month: d.getMonth(), items: [] };
      }
      groups[key].items.push(tx);
    }

    // Sort keys descending (most recent first)
    const sortedKeys = Object.keys(groups).sort().reverse();

    const fragment = document.createDocumentFragment();

    for (const key of sortedKeys) {
      const g = groups[key];
      const monthLabel = `${MONTH_NAMES[g.month]} ${g.year}`;

      const totals = { food: 0, transport: 0, fun: 0 };
      let total = 0;
      for (const tx of g.items) {
        if (totals[tx.category] !== undefined) totals[tx.category] += tx.amount;
        total += tx.amount;
      }

      const div = document.createElement('div');
      div.className = 'summary-month';
      div.innerHTML = `
        <p class="summary-month__title">${monthLabel}</p>
        ${CATEGORY_ORDER.map(c => `
          <div class="summary-month__row">
            <span class="summary-month__cat">${CATEGORIES[c].icon} ${CATEGORIES[c].label}</span>
            <span class="summary-month__val">${formatCurrency(totals[c])}</span>
          </div>
        `).join('')}
        <div class="summary-month__total">
          <span>Total</span>
          <span>${formatCurrency(total)}</span>
        </div>
      `;
      fragment.appendChild(div);
    }

    dom.summaryGrid.appendChild(fragment);
  }

  // ─── Full Render ─────────────────────────────────────────
  function renderAll() {
    renderBalance();
    renderChart();
    renderTransactions();
    renderMonthlySummary();
  }

  // ─── Add Transaction ────────────────────────────────────
  function addTransaction(name, amount, category) {
    const tx = {
      id: generateId(),
      name: name.trim(),
      amount: parseFloat(amount),
      category,
      timestamp: Date.now(),
    };
    transactions.push(tx);
    saveTransactions();
    renderAll();
    showToast(`Added "${tx.name}" — ${formatCurrency(tx.amount)}`);
  }

  // ─── Delete Transaction ──────────────────────────────────
  function deleteTransaction(id) {
    const li = dom.txList.querySelector(`.tx-item[data-id="${id}"]`);
    if (li) {
      li.classList.add('removing');
      li.addEventListener('animationend', () => {
        transactions = transactions.filter(tx => tx.id !== id);
        saveTransactions();
        renderAll();
        showToast('Transaction deleted', 'error');
      });
    } else {
      transactions = transactions.filter(tx => tx.id !== id);
      saveTransactions();
      renderAll();
    }
  }

  // ─── Form Validation ────────────────────────────────────
  function validateForm() {
    let valid = true;
    const fields = [dom.inputName, dom.inputAmount, dom.inputCategory];

    fields.forEach(f => f.classList.remove('error'));

    if (!dom.inputName.value.trim()) {
      dom.inputName.classList.add('error');
      valid = false;
    }

    const amt = parseFloat(dom.inputAmount.value);
    if (isNaN(amt) || amt <= 0) {
      dom.inputAmount.classList.add('error');
      valid = false;
    }

    if (!dom.inputCategory.value) {
      dom.inputCategory.classList.add('error');
      valid = false;
    }

    if (!valid) {
      showToast('Please fill in all fields correctly', 'warning');
    }

    return valid;
  }

  // ─── Event Listeners ────────────────────────────────────

  // Form submit
  dom.form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validateForm()) return;

    addTransaction(
      dom.inputName.value,
      dom.inputAmount.value,
      dom.inputCategory.value
    );

    dom.form.reset();
    dom.inputName.focus();
  });

  // Clear error styling on input
  [dom.inputName, dom.inputAmount, dom.inputCategory].forEach(el => {
    el.addEventListener('input', () => el.classList.remove('error'));
    el.addEventListener('change', () => el.classList.remove('error'));
  });

  // Delete button (event delegation)
  dom.txList.addEventListener('click', function (e) {
    const btn = e.target.closest('.tx-item__delete');
    if (btn) {
      deleteTransaction(btn.dataset.id);
    }
  });

  // Sort tabs
  dom.sortTabs.addEventListener('click', function (e) {
    const btn = e.target.closest('.tabs__btn');
    if (!btn) return;
    dom.sortTabs.querySelectorAll('.tabs__btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentSort = btn.dataset.sort;
    renderTransactions();
  });

  // Spending limit
  dom.limitInput.addEventListener('input', function () {
    saveLimit();
    checkLimit(getTotal());
    renderTransactions();  // re-evaluate over-limit items
  });

  // ─── Initialise ──────────────────────────────────────────
  loadTransactions();
  loadLimit();
  renderAll();
})();
