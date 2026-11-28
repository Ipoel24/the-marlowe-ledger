// Wiring: hash routing and every control on the page. Each section is
// rendered from the live state, and each control changes the state and
// re-renders the section it belongs to, so the screen always shows the
// ledger as it stands. No control is decorative.

import { state, addTransaction, deleteTransaction, editTransaction, toggleBill, adjustEnvelope, contributeToGoal } from './state.js';
import { renderDashboard, renderTransactions, renderBudgets, renderBills, renderGoals, renderPlanner, renderReports } from './render.js';

const PAGES = {
  '/dashboard': { render: renderDashboard, title: 'Dashboard' },
  '/transactions': { render: renderTransactions, title: 'Transactions' },
  '/budgets': { render: renderBudgets, title: 'Budgets' },
  '/bills': { render: renderBills, title: 'Bills' },
  '/goals': { render: renderGoals, title: 'Goals' },
  '/planner': { render: renderPlanner, title: '50/30/20 Planner' },
  '/reports': { render: renderReports, title: 'Reports' },
};

const app = document.getElementById('app');
const nav = document.getElementById('nav');

function route() {
  const hash = window.location.hash || '#/dashboard';
  const key = Object.keys(PAGES).find((k) => hash === '#' + k) || '/dashboard';
  app.innerHTML = PAGES[key].render();
  for (const link of nav.querySelectorAll('a')) {
    link.classList.toggle('active', link.getAttribute('href') === '#' + key);
  }
  document.title = `${PAGES[key].title} · The Marlowe Ledger`;
  window.scrollTo(0, 0);
}

function rerender() {
  route();
}

function amountOf(value) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : null;
}

app.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.target;
  if (form.id === 'tx-form') {
    const amount = amountOf(form.querySelector('#tx-amount').value);
    const merchant = form.querySelector('#tx-merchant').value.trim();
    const date = form.querySelector('#tx-date').value;
    const category = form.querySelector('#tx-category').value;
    if (!amount || !merchant || !date) return;
    addTransaction({ date, kind: 'spend', merchant, category, amount });
    rerender();
  }
  if (form.id === 'planner-form') {
    const income = amountOf(form.querySelector('#planner-income').value);
    if (income === null) return;
    state.takeHome = income;
    const split = { needs: Math.round(income * 0.5), wants: Math.round(income * 0.3), savings: income - Math.round(income * 0.5) - Math.round(income * 0.3) };
    state.plan.needs.target = split.needs;
    state.plan.wants.target = split.wants;
    state.plan.savings.target = split.savings;
    rerender();
  }
  if (form.classList.contains('goal-form')) {
    const goalId = form.getAttribute('data-goal');
    const amount = amountOf(form.querySelector('input').value);
    if (amount === null) return;
    contributeToGoal(goalId, amount);
    rerender();
  }
});

app.addEventListener('click', (event) => {
  const del = event.target.closest('[data-del]');
  if (del) {
    deleteTransaction(del.getAttribute('data-del'));
    rerender();
    return;
  }
  const edit = event.target.closest('[data-edit]');
  if (edit) {
    const id = edit.getAttribute('data-edit');
    const tx = state.transactions.find((item) => item.id === id);
    if (!tx) return;
    const merchant = window.prompt('Merchant', tx.merchant);
    if (merchant === null) return;
    const amountText = window.prompt('Amount in dollars', String(tx.amount));
    const amount = amountText === null ? null : amountOf(amountText);
    if (amount === null) return;
    editTransaction(id, { merchant: merchant.trim() || tx.merchant, amount });
    rerender();
    return;
  }
  const bill = event.target.closest('[data-bill]');
  if (bill) {
    toggleBill(bill.getAttribute('data-bill'));
    rerender();
  }
});

app.addEventListener('change', (event) => {
  const el = event.target;
  if (el.id === 'tx-filter') {
    state.filter = el.value;
    rerender();
    return;
  }
  if (el.id === 'report-range') {
    state.reportRange = Number(el.value);
    rerender();
    return;
  }
  if (el.hasAttribute('data-plan')) {
    const amount = Number(el.value);
    if (Number.isFinite(amount) && amount >= 0) adjustEnvelope(el.getAttribute('data-plan'), Math.round(amount));
    rerender();
  }
});

app.addEventListener('input', (event) => {
  if (event.target.id === 'tx-search') {
    state.query = event.target.value;
    const table = app.querySelector('.ledger-table tbody');
    const count = app.querySelector('.count');
    if (!table) return;
    const list = state.transactions
      .slice()
      .sort((a, b) => (a.date < b.date ? 1 : -1))
      .filter((tx) => {
        if (state.filter !== 'all' && tx.kind !== state.filter) return false;
        return (tx.merchant + ' ' + tx.category).toLowerCase().includes(state.query.toLowerCase());
      });
    table.innerHTML = list.map((tx) => `<tr>
      <td>${tx.date}</td><td>${tx.merchant}</td><td>${tx.category}</td>
      <td class="num">${tx.kind === 'pay' ? '+' : '−'}$${tx.amount.toLocaleString('en-US')}</td>
      <td class="row-actions"><button type="button" data-edit="${tx.id}">Edit</button> <button type="button" data-del="${tx.id}">Delete</button></td>
    </tr>`).join('');
    if (count) count.textContent = `${list.length} of ${state.transactions.length} movements shown.`;
  }
});

window.addEventListener('hashchange', route);
route();
