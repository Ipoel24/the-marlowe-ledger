// In-memory state and the operations the site's controls call.
// Nothing here touches the network or storage: the ledger lives for the
// visit, and every control re-renders the section it changed so the numbers
// on screen are always the numbers the state holds.

import { HOUSEHOLD, PLAN, ENVELOPES, TRANSACTIONS, BILLS, GOALS, HISTORY } from './data.js';

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export const state = {
  takeHome: HOUSEHOLD.takeHome,
  plan: clone(PLAN),
  envelopes: clone(ENVELOPES),
  transactions: clone(TRANSACTIONS),
  bills: clone(BILLS),
  goals: clone(GOALS),
  history: clone(HISTORY),
  filter: 'all',
  query: '',
  reportRange: 6,
};

export function money(amount) {
  const sign = amount < 0 ? '-' : '';
  const abs = Math.abs(amount);
  return sign + '$' + abs.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

export function moneyCents(amount) {
  return '$' + amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function groupTotals() {
  const out = { needs: { planned: 0, spent: 0 }, wants: { planned: 0, spent: 0 }, savings: { planned: 0, spent: 0 } };
  for (const env of state.envelopes) {
    out[env.group].planned += env.planned;
    out[env.group].spent += env.spent;
  }
  return out;
}

export function spentTotal() {
  return state.envelopes.reduce((sum, env) => sum + env.spent, 0);
}

export function plannedTotal() {
  return state.envelopes.reduce((sum, env) => sum + env.planned, 0);
}

export function cashLeft() {
  return state.takeHome - spentTotal();
}

export function unassigned() {
  return state.takeHome - plannedTotal();
}

// The 50/30/20 split of any take-home figure, and how the household's own
// plan compares with it. The planner section reads this live.
export function splitFor(income) {
  const needs = Math.round(income * 0.5);
  const wants = Math.round(income * 0.3);
  const savings = income - needs - wants;
  return { needs, wants, savings };
}

export function planGap(group) {
  return state.plan[group].planned - state.plan[group].target;
}

function envelopeFor(category) {
  return state.envelopes.find((env) => env.name === category);
}

export function addTransaction(entry) {
  const id = 'u' + Date.now().toString(36) + Math.floor(Math.random() * 1000);
  const tx = { id, date: entry.date, kind: entry.kind, merchant: entry.merchant, category: entry.category, amount: entry.amount };
  state.transactions.push(tx);
  if (entry.kind === 'spend') {
    const env = envelopeFor(entry.category);
    if (env) env.spent += entry.amount;
  }
  return tx;
}

export function deleteTransaction(id) {
  const index = state.transactions.findIndex((tx) => tx.id === id);
  if (index === -1) return false;
  const tx = state.transactions[index];
  if (tx.kind === 'spend') {
    const env = envelopeFor(tx.category);
    if (env) env.spent = Math.max(0, env.spent - tx.amount);
  }
  state.transactions.splice(index, 1);
  return true;
}

export function editTransaction(id, patch) {
  const tx = state.transactions.find((item) => item.id === id);
  if (!tx) return false;
  if (tx.kind === 'spend') {
    const env = envelopeFor(tx.category);
    if (env) env.spent = Math.max(0, env.spent - tx.amount);
  }
  Object.assign(tx, patch);
  if (tx.kind === 'spend') {
    const env = envelopeFor(tx.category);
    if (env) env.spent += tx.amount;
  }
  return true;
}

export function toggleBill(id) {
  const bill = state.bills.find((item) => item.id === id);
  if (!bill) return false;
  bill.paid = !bill.paid;
  return true;
}

export function adjustEnvelope(id, planned) {
  const env = state.envelopes.find((item) => item.id === id);
  if (!env) return false;
  env.planned = Math.max(0, planned);
  const group = env.group;
  state.plan[group].planned = state.envelopes
    .filter((item) => item.group === group)
    .reduce((sum, item) => sum + item.planned, 0);
  return true;
}

export function contributeToGoal(id, amount) {
  const goal = state.goals.find((item) => item.id === id);
  if (!goal || amount <= 0) return false;
  goal.saved = Math.min(goal.target, goal.saved + amount);
  return true;
}

export function visibleTransactions() {
  let list = state.transactions.slice().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  if (state.filter !== 'all') {
    list = list.filter((tx) => tx.kind === state.filter || envelopeFor(tx.category)?.group === state.filter);
  }
  if (state.query) {
    const q = state.query.toLowerCase();
    list = list.filter((tx) => (tx.merchant + ' ' + tx.category).toLowerCase().includes(q));
  }
  return list;
}

export function billsDue() {
  return state.bills.filter((bill) => !bill.paid).sort((a, b) => (a.due < b.due ? -1 : 1));
}

export function billsPaid() {
  return state.bills.filter((bill) => bill.paid);
}
