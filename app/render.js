// Renderers: each section of the ledger as an HTML string, built from the
// live state. The dashboard is the cover: the month at a glance, the
// 50/30/20 bar, and the one honest headline (needs runs over its target).
// Every other section is the same ledger, one job per page.

import { state, money, groupTotals, spentTotal, plannedTotal, cashLeft, unassigned, splitFor, planGap, visibleTransactions, billsDue, billsPaid } from './state.js';
import { HOUSEHOLD, GROUPS, HISTORY } from './data.js';
import { hbars, allocationBar, trendBars, goalBar, esc } from './charts.js';

function groupRow(group) {
  const totals = groupTotals()[group];
  const target = state.plan[group].target;
  const gap = planGap(group);
  const gapText = gap > 0
    ? `${GROUPS[group].label} runs ${money(gap)} over its ${money(target)} target`
    : gap < 0
      ? `${money(-gap)} of breathing room under the ${money(target)} target`
      : `Right on its ${money(target)} target`;
  return `<div class="group-line">
    <div class="group-name"><span class="swatch" style="background:${GROUPS[group].color}"></span>${GROUPS[group].label}</div>
    <div class="group-figures"><strong>${money(totals.spent)}</strong> spent of ${money(totals.planned)} planned</div>
    <div class="group-note">${gapText}</div>
  </div>`;
}

export function renderDashboard() {
  const totals = groupTotals();
  const split = splitFor(state.takeHome);
  const parts = [
    { label: 'Needs', value: totals.needs.spent, share: Math.round((totals.needs.spent / state.takeHome) * 100), color: '#1b2a4a' },
    { label: 'Wants', value: totals.wants.spent, share: Math.round((totals.wants.spent / state.takeHome) * 100), color: '#4a6fa5' },
    { label: 'Savings', value: totals.savings.spent, share: Math.round((totals.savings.spent / state.takeHome) * 100), color: '#1e6b3a' },
    { label: 'Still to spend', value: cashLeft(), share: Math.round((cashLeft() / state.takeHome) * 100), color: '#c3cede' },
  ];
  const recent = visibleTransactions().slice(0, 5);
  const due = billsDue();
  const over = planGap('needs');
  return `<section id="dashboard" class="page">
    <p class="dateline">${HOUSEHOLD.month} · ${HOUSEHOLD.members}</p>
    <h1>The Marlowe Ledger</h1>
    <p class="lede">A household budget book for a family of three. Take-home pay ${money(state.takeHome)} a month, split by the 50/30/20 rule, and every dollar given a job before the month begins.</p>
    <div class="figures">
      <div class="figure"><span class="figure-label">Take-home</span><strong>${money(state.takeHome)}</strong></div>
      <div class="figure"><span class="figure-label">Spent and moved</span><strong>${money(spentTotal())}</strong></div>
      <div class="figure"><span class="figure-label">Cash left</span><strong>${money(cashLeft())}</strong></div>
      <div class="figure"><span class="figure-label">Unassigned</span><strong>${money(unassigned())}</strong></div>
    </div>
    <h2>Where November stands</h2>
    ${allocationBar(parts)}
    <div class="alloc-legend">${parts.map((p) => `<div><span class="swatch" style="background:${p.color}"></span><strong>${p.label}</strong><br>$${p.value.toLocaleString('en-US')} · ${p.share}%</div>`).join('')}</div>
    <p class="callout">Needs is ${money(over)} over its ${money(split.needs)} target. The rent went up in October and the plan has not caught up yet. Wants and savings are holding their lines, so the fix is a smaller wants envelope, not a smaller emergency fund.</p>
    ${groupRow('needs')}
    ${groupRow('wants')}
    ${groupRow('savings')}
    <div class="two-col">
      <div>
        <h2>Latest movements</h2>
        <ul class="mini-list">${recent.map((tx) => `<li><span>${esc(tx.date.slice(5))} · ${esc(tx.merchant)}</span><strong>${tx.kind === 'pay' ? '+' : '−'}${money(tx.amount)}</strong></li>`).join('')}</ul>
        <p><a class="text-link" href="#/transactions">See every transaction</a></p>
      </div>
      <div>
        <h2>Coming due</h2>
        <ul class="mini-list">${due.map((bill) => `<li><span>${esc(bill.name)} · due ${esc(bill.due.slice(5))}</span><strong>${money(bill.amount)}</strong></li>`).join('')}</ul>
        <p><a class="text-link" href="#/bills">See all bills</a></p>
      </div>
    </div>
  </section>`;
}

export function renderTransactions() {
  const list = visibleTransactions();
  const cats = [...new Set(state.envelopes.map((env) => env.name))];
  return `<section id="transactions" class="page">
    <h1>Transactions</h1>
    <p class="lede">Every dollar in and out of the Marlowe household in November. Add one, fix one, or take one out, and the envelopes update with it.</p>
    <form class="add-form" id="tx-form">
      <label>Date <input type="date" id="tx-date" value="2026-11-28" required></label>
      <label>Merchant <input type="text" id="tx-merchant" placeholder="GreenMart" required></label>
      <label>Envelope <select id="tx-category">${cats.map((c) => `<option>${esc(c)}</option>`).join('')}</select></label>
      <label>Amount <input type="number" id="tx-amount" min="1" step="1" placeholder="40" required></label>
      <button type="submit">Add transaction</button>
    </form>
    <div class="filters">
      <label>Show <select id="tx-filter">
        <option value="all">Everything</option>
        <option value="spend">Spending</option>
        <option value="move">Savings moves</option>
        <option value="pay">Income</option>
        <option value="needs">Needs</option>
        <option value="wants">Wants</option>
        <option value="savings">Savings</option>
      </select></label>
      <label>Search <input type="search" id="tx-search" placeholder="merchant or envelope"></label>
    </div>
    <table class="ledger-table">
      <thead><tr><th>Date</th><th>Merchant</th><th>Envelope</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody>${list.map((tx) => `<tr>
        <td>${esc(tx.date)}</td>
        <td>${esc(tx.merchant)}</td>
        <td>${esc(tx.category)}</td>
        <td class="num">${tx.kind === 'pay' ? '+' : '−'}${money(tx.amount)}</td>
        <td class="row-actions"><button type="button" data-edit="${tx.id}">Edit</button> <button type="button" data-del="${tx.id}">Delete</button></td>
      </tr>`).join('')}</tbody>
    </table>
    <p class="count">${list.length} of ${state.transactions.length} movements shown.</p>
  </section>`;
}

export function renderBudgets() {
  const totals = groupTotals();
  const rows = (group) => state.envelopes.filter((env) => env.group === group);
  const max = Math.max(...state.envelopes.map((env) => env.planned));
  const groupSection = (group) => `<h2>${GROUPS[group].label} — ${money(totals[group].spent)} of ${money(totals[group].planned)} planned</h2>
    ${hbars(rows(group).map((env) => ({ label: env.name, value: env.spent, limit: env.planned, color: GROUPS[group].color })), max)}
    <table class="ledger-table envelope-table">
      <thead><tr><th>Envelope</th><th class="num">Planned</th><th class="num">Spent</th><th class="num">Left</th><th>Change the plan</th></tr></thead>
      <tbody>${rows(group).map((env) => `<tr>
        <td>${esc(env.name)}<br><span class="sub">${esc(env.note)}</span></td>
        <td class="num">${money(env.planned)}</td>
        <td class="num">${money(env.spent)}</td>
        <td class="num ${env.planned - env.spent < 0 ? 'over' : ''}">${money(env.planned - env.spent)}</td>
        <td><label class="inline-label">$ <input type="number" min="0" step="5" value="${env.planned}" data-plan="${env.id}" aria-label="Planned amount for ${esc(env.name)}"></label></td>
      </tr>`).join('')}</tbody>
    </table>`;
  return `<section id="budgets" class="page">
    <h1>Budgets</h1>
    <p class="lede">Eighteen envelopes, one per job the money has to do. The red tick on a bar is the plan; a bar that passes it is over budget. Change any planned figure and the group totals move with it.</p>
    ${groupSection('needs')}
    ${groupSection('wants')}
    ${groupSection('savings')}
    <p class="callout">Planned in all: ${money(plannedTotal())} of ${money(state.takeHome)} take-home. ${money(unassigned())} is still unassigned. Give it a job in the planner, or leave it as slack for the last days of the month.</p>
  </section>`;
}

export function renderBills() {
  const due = billsDue();
  const paid = billsPaid();
  const dueTotal = due.reduce((sum, bill) => sum + bill.amount, 0);
  const billRow = (bill) => `<tr>
    <td>${esc(bill.name)}<br><span class="sub">${esc(bill.payee)}</span></td>
    <td>${esc(bill.due)}</td>
    <td class="num">${money(bill.amount)}</td>
    <td><button type="button" data-bill="${bill.id}">${bill.paid ? 'Mark unpaid' : 'Mark paid'}</button></td>
  </tr>`;
  return `<section id="bills" class="page">
    <h1>Bills</h1>
    <p class="lede">What the household owes, when it is due, and whether it is settled. ${money(dueTotal)} is still to pay this cycle.</p>
    <h2>Still to pay (${due.length})</h2>
    <table class="ledger-table">
      <thead><tr><th>Bill</th><th>Due</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody>${due.map(billRow).join('') || '<tr><td colspan="4">Nothing outstanding. Every bill is settled.</td></tr>'}</tbody>
    </table>
    <h2>Paid (${paid.length})</h2>
    <table class="ledger-table">
      <thead><tr><th>Bill</th><th>Due</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody>${paid.map(billRow).join('')}</tbody>
    </table>
  </section>`;
}

export function renderGoals() {
  return `<section id="goals" class="page">
    <h1>Goals</h1>
    <p class="lede">Four things the household is saving toward. Add money to any goal and its bar moves at once; a goal stops at its target, it never overshoots.</p>
    ${state.goals.map((goal) => {
      const pct = Math.min(100, Math.round((goal.saved / goal.target) * 100));
      return `<div class="goal">
        <div class="goal-head"><h2>${esc(goal.name)}</h2><strong>${money(goal.saved)} of ${money(goal.target)} · ${pct}%</strong></div>
        ${goalBar(goal.saved, goal.target, '#1e6b3a')}
        <p class="sub">${esc(goal.note)}</p>
        <form class="goal-form" data-goal="${goal.id}">
          <label>Add $ <input type="number" min="1" step="5" value="50" required></label>
          <button type="submit">Add to this goal</button>
        </form>
      </div>`;
    }).join('')}
  </section>`;
}

export function renderPlanner() {
  const split = splitFor(state.takeHome);
  const gap = (group) => state.plan[group].planned - split[group];
  const gapLine = (group) => {
    const g = gap(group);
    if (g === 0) return 'Exactly on the rule.';
    return g > 0 ? `${money(g)} over the rule.` : `${money(-g)} under the rule.`;
  };
  return `<section id="planner" class="page">
    <h1>50/30/20 Planner</h1>
    <p class="lede">The rule, in plain numbers: half of take-home pay for needs, thirty percent for wants, twenty percent for savings and extra debt payments. Type a different income and the split moves with it.</p>
    <form class="planner-form" id="planner-form">
      <label>Monthly take-home pay $ <input type="number" id="planner-income" min="0" step="50" value="${state.takeHome}" required></label>
      <button type="submit">Apply income</button>
    </form>
    <table class="ledger-table">
      <thead><tr><th>Share</th><th class="num">Rule says</th><th class="num">This household plans</th><th>Difference</th></tr></thead>
      <tbody>
        <tr><td>Needs · 50%</td><td class="num">${money(split.needs)}</td><td class="num">${money(state.plan.needs.planned)}</td><td>${gapLine('needs')}</td></tr>
        <tr><td>Wants · 30%</td><td class="num">${money(split.wants)}</td><td class="num">${money(state.plan.wants.planned)}</td><td>${gapLine('wants')}</td></tr>
        <tr><td>Savings · 20%</td><td class="num">${money(split.savings)}</td><td class="num">${money(state.plan.savings.planned)}</td><td>${gapLine('savings')}</td></tr>
      </tbody>
    </table>
    <p class="callout">The honest read: needs is the only share over its line, by ${money(gap('needs'))}. Rent is the cause, and rent is the hardest line to move. The practical fix is to take ${money(Math.min(gap('needs'), -gap('wants')))} from wants, where ${money(-gap('wants'))} of slack is sitting, and leave savings alone.</p>
  </section>`;
}

export function renderReports() {
  const range = state.reportRange;
  const months = HISTORY.slice(-range);
  const totals = groupTotals();
  const max = Math.max(...state.envelopes.map((env) => env.spent));
  const catRows = state.envelopes
    .filter((env) => env.spent > 0)
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 8)
    .map((env) => ({ label: env.name, value: env.spent, color: GROUPS[env.group].color }));
  return `<section id="reports" class="page">
    <h1>Reports</h1>
    <p class="lede">Six months of the Marlowe household, at a glance. Spending is the dark bar, saving is the green bar, and the red tick is take-home pay.</p>
    <div class="filters">
      <label>Show <select id="report-range">
        <option value="3" ${range === 3 ? 'selected' : ''}>Last 3 months</option>
        <option value="6" ${range === 6 ? 'selected' : ''}>Last 6 months</option>
      </select></label>
    </div>
    ${trendBars(months)}
    <p class="legend"><span class="swatch" style="background:#1b2a4a"></span> Spent
    <span class="swatch" style="background:#1e6b3a"></span> Saved
    <span class="swatch" style="background:#b3402e"></span> Take-home pay</p>
    <h2>Where November went, by envelope</h2>
    ${hbars(catRows, max)}
    <div class="two-col">
      <div>
        <h2>The month in numbers</h2>
        <ul class="mini-list">
          <li><span>Needs spent</span><strong>${money(totals.needs.spent)}</strong></li>
          <li><span>Wants spent</span><strong>${money(totals.wants.spent)}</strong></li>
          <li><span>Savings moved</span><strong>${money(totals.savings.spent)}</strong></li>
          <li><span>Cash left</span><strong>${money(cashLeft())}</strong></li>
        </ul>
      </div>
      <div>
        <h2>Best and worst months</h2>
        <ul class="mini-list">
          <li><span>Most saved</span><strong>Nov 2026 · ${money(840)}</strong></li>
          <li><span>Least saved</span><strong>Sep 2026 · ${money(640)}</strong></li>
          <li><span>Highest spending</span><strong>Sep 2026 · ${money(3310)}</strong></li>
          <li><span>Lowest spending</span><strong>Nov 2026 · ${money(2852)}</strong></li>
        </ul>
      </div>
    </div>
  </section>`;
}
