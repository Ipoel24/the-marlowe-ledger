// Seed data for the Marlowe household ledger, November 2026.
// A fictional two-adult, one-child household. Take-home pay $4,200 a month.
// Every figure below is the site's own working data: the budget envelopes,
// the month's transactions, the bills, the savings goals and six months of
// history for the reports. Amounts are in US dollars.

export const HOUSEHOLD = {
  name: 'The Marlowe household',
  members: 'Mara and Dev Marlowe, and June, 6',
  month: 'November 2026',
  takeHome: 4200,
  currency: 'USD',
};

// The 50/30/20 split of take-home pay, and what the household actually
// planned for each envelope this month. Needs runs $240 over its target;
// that overrun is the month's honest headline, not a rounding error.
export const PLAN = {
  needs: { target: 2100, planned: 2340 },
  wants: { target: 1260, planned: 795 },
  savings: { target: 840, planned: 840 },
};

export const ENVELOPES = [
  { id: 'rent', group: 'needs', name: 'Rent', planned: 1150, spent: 1150, note: 'Maple Court Apartments, due the 1st' },
  { id: 'groceries', group: 'needs', name: 'Groceries', planned: 460, spent: 412, note: 'GreenMart, four shops so far' },
  { id: 'utilities', group: 'needs', name: 'Utilities', planned: 150, spent: 148, note: 'Power, water and internet' },
  { id: 'transport', group: 'needs', name: 'Transport', planned: 140, spent: 132, note: 'Bus passes and fuel' },
  { id: 'insurance', group: 'needs', name: 'Insurance', planned: 110, spent: 110, note: 'SafeHome, paid the 15th' },
  { id: 'childcare', group: 'needs', name: 'Childcare', planned: 210, spent: 210, note: 'Little Oaks Daycare' },
  { id: 'loan-min', group: 'needs', name: 'Loan minimum', planned: 120, spent: 120, note: 'First Bank, the minimum only' },
  { id: 'dining', group: 'wants', name: 'Dining out', planned: 220, spent: 186, note: 'Five meals out this month' },
  { id: 'streaming', group: 'wants', name: 'Streaming', planned: 45, spent: 45, note: 'StreamPlus, MusicBox, NewsApp' },
  { id: 'gym', group: 'wants', name: 'Gym', planned: 60, spent: 60, note: 'FitWorks, two memberships' },
  { id: 'hobbies', group: 'wants', name: 'Hobbies', planned: 120, spent: 95, note: 'Craft supplies and books' },
  { id: 'trips', group: 'wants', name: 'Weekend trips', planned: 180, spent: 120, note: 'One night at Lakeside Inn' },
  { id: 'clothes', group: 'wants', name: 'Clothes', planned: 90, spent: 64, note: 'Thread & Co, June outgrew her coat' },
  { id: 'gifts', group: 'wants', name: 'Gifts', planned: 80, spent: 0, note: 'Nothing bought yet this month' },
  { id: 'emergency', group: 'savings', name: 'Emergency fund', planned: 400, spent: 400, note: 'Moved on payday, the 1st' },
  { id: 'retirement', group: 'savings', name: 'Retirement', planned: 250, spent: 250, note: 'Moved on payday, the 1st' },
  { id: 'extra-debt', group: 'savings', name: 'Extra debt payment', planned: 150, spent: 150, note: 'Above the minimum, on the 1st' },
  { id: 'holiday', group: 'savings', name: 'Holiday fund', planned: 40, spent: 40, note: 'Moved on payday, the 1st' },
];

// Every money movement in November, newest first in the file, rendered
// oldest first on the page. kind is spend, move (savings transfer) or pay
// (income). The four savings moves and the paycheck are the month's spine.
export const TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', kind: 'pay', merchant: 'Marlowe take-home pay', category: 'Income', amount: 4200 },
  { id: 't02', date: '2026-11-01', kind: 'move', merchant: 'Emergency fund transfer', category: 'Emergency fund', amount: 400 },
  { id: 't03', date: '2026-11-01', kind: 'move', merchant: 'Retirement transfer', category: 'Retirement', amount: 250 },
  { id: 't04', date: '2026-11-01', kind: 'move', merchant: 'Extra loan payment', category: 'Extra debt payment', amount: 150 },
  { id: 't05', date: '2026-11-01', kind: 'move', merchant: 'Holiday fund transfer', category: 'Holiday fund', amount: 40 },
  { id: 't06', date: '2026-11-01', kind: 'spend', merchant: 'Maple Court Apartments', category: 'Rent', amount: 1150 },
  { id: 't07', date: '2026-11-02', kind: 'spend', merchant: 'GreenMart', category: 'Groceries', amount: 96 },
  { id: 't08', date: '2026-11-03', kind: 'spend', merchant: 'City Power', category: 'Utilities', amount: 78 },
  { id: 't09', date: '2026-11-04', kind: 'spend', merchant: 'Noodle House', category: 'Dining out', amount: 34 },
  { id: 't10', date: '2026-11-05', kind: 'spend', merchant: 'Burger Joint', category: 'Dining out', amount: 42 },
  { id: 't11', date: '2026-11-06', kind: 'spend', merchant: 'GreenMart', category: 'Groceries', amount: 112 },
  { id: 't12', date: '2026-11-07', kind: 'spend', merchant: 'Metro Transit', category: 'Transport', amount: 52 },
  { id: 't13', date: '2026-11-09', kind: 'spend', merchant: 'Little Oaks Daycare', category: 'Childcare', amount: 210 },
  { id: 't14', date: '2026-11-11', kind: 'spend', merchant: 'StreamPlus', category: 'Streaming', amount: 15 },
  { id: 't15', date: '2026-11-12', kind: 'spend', merchant: 'GreenMart', category: 'Groceries', amount: 88 },
  { id: 't16', date: '2026-11-14', kind: 'spend', merchant: 'Pizza Corner', category: 'Dining out', amount: 28 },
  { id: 't17', date: '2026-11-15', kind: 'spend', merchant: 'SafeHome Insurance', category: 'Insurance', amount: 110 },
  { id: 't18', date: '2026-11-15', kind: 'spend', merchant: 'MusicBox', category: 'Streaming', amount: 12 },
  { id: 't19', date: '2026-11-16', kind: 'spend', merchant: 'FitWorks', category: 'Gym', amount: 60 },
  { id: 't20', date: '2026-11-18', kind: 'spend', merchant: 'GreenMart', category: 'Groceries', amount: 116 },
  { id: 't21', date: '2026-11-19', kind: 'spend', merchant: 'Sushi Bar', category: 'Dining out', amount: 58 },
  { id: 't22', date: '2026-11-20', kind: 'spend', merchant: 'PetroStop', category: 'Transport', amount: 80 },
  { id: 't23', date: '2026-11-20', kind: 'spend', merchant: 'First Bank loan', category: 'Loan minimum', amount: 120 },
  { id: 't24', date: '2026-11-22', kind: 'spend', merchant: 'Craft & Co', category: 'Hobbies', amount: 95 },
  { id: 't25', date: '2026-11-24', kind: 'spend', merchant: 'Lakeside Inn', category: 'Weekend trips', amount: 120 },
  { id: 't26', date: '2026-11-25', kind: 'spend', merchant: 'Thread & Co', category: 'Clothes', amount: 64 },
  { id: 't27', date: '2026-11-26', kind: 'spend', merchant: 'NetLink', category: 'Utilities', amount: 70 },
  { id: 't28', date: '2026-11-26', kind: 'spend', merchant: 'NewsApp', category: 'Streaming', amount: 18 },
  { id: 't29', date: '2026-11-27', kind: 'spend', merchant: 'Taco Stand', category: 'Dining out', amount: 24 },
];

export const BILLS = [
  { id: 'b1', name: 'Rent', payee: 'Maple Court Apartments', amount: 1150, due: '2026-11-01', paid: true },
  { id: 'b2', name: 'Electric', payee: 'City Power', amount: 78, due: '2026-11-05', paid: true },
  { id: 'b3', name: 'Childcare', payee: 'Little Oaks Daycare', amount: 210, due: '2026-11-09', paid: true },
  { id: 'b4', name: 'Insurance', payee: 'SafeHome Insurance', amount: 110, due: '2026-11-15', paid: true },
  { id: 'b5', name: 'Internet', payee: 'NetLink', amount: 70, due: '2026-11-15', paid: true },
  { id: 'b6', name: 'Loan minimum', payee: 'First Bank', amount: 120, due: '2026-11-20', paid: true },
  { id: 'b7', name: 'Water', payee: 'City Water', amount: 42, due: '2026-11-28', paid: false },
  { id: 'b8', name: 'Phone', payee: 'MobileOne', amount: 65, due: '2026-12-02', paid: false },
];

export const GOALS = [
  { id: 'g1', name: 'Emergency fund', target: 10000, saved: 6400, note: 'Six months of needs, the first thing to finish' },
  { id: 'g2', name: 'New car', target: 8000, saved: 2100, note: 'The old hatchback is on its last legs' },
  { id: 'g3', name: 'Holiday', target: 1200, saved: 760, note: 'A week by the lake in the spring' },
  { id: 'g4', name: 'Home deposit', target: 25000, saved: 3200, note: 'Slow and steady, a few years out' },
];

// Six months of history for the reports: income is flat, spending is the
// month's needs plus wants, savings is what was moved that month.
export const HISTORY = [
  { month: 'Jun 2026', income: 4200, spent: 3120, saved: 780 },
  { month: 'Jul 2026', income: 4200, spent: 3240, saved: 690 },
  { month: 'Aug 2026', income: 4200, spent: 3080, saved: 820 },
  { month: 'Sep 2026', income: 4200, spent: 3310, saved: 640 },
  { month: 'Oct 2026', income: 4200, spent: 3180, saved: 720 },
  { month: 'Nov 2026', income: 4200, spent: 2852, saved: 840 },
];

export const GROUPS = {
  needs: { label: 'Needs', color: '#1b2a4a' },
  wants: { label: 'Wants', color: '#4a6fa5' },
  savings: { label: 'Savings', color: '#1e6b3a' },
};
