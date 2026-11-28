// Hand-rolled SVG charts. No library, no canvas, no network: each function
// takes plain numbers and returns an SVG string the renderers drop into the
// page. Every chart carries its own labels as text, so the figures are
// readable in the screenshot as well as in the source.

export function esc(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// One horizontal bar per row: a label, a track, a fill, and the value at the
// end. Used for the budget envelopes and the category breakdown.
export function hbars(rows, max) {
  const width = 560;
  const labelW = 150;
  const valueW = 70;
  const barW = width - labelW - valueW;
  const rowH = 30;
  const height = rows.length * rowH + 8;
  let out = `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Bar chart">`;
  rows.forEach((row, i) => {
    const y = 8 + i * rowH;
    const fillW = Math.max(2, Math.min(barW, (row.value / max) * barW));
    const over = row.limit !== undefined && row.value > row.limit;
    out += `<text x="0" y="${y + 14}" font-size="13" fill="#1b2a4a">${esc(row.label)}</text>`;
    out += `<rect x="${labelW}" y="${y}" width="${barW}" height="16" fill="#e8edf3" />`;
    out += `<rect x="${labelW}" y="${y}" width="${fillW}" height="16" fill="${over ? '#b3402e' : row.color}" />`;
    if (row.limit !== undefined) {
      const markX = labelW + Math.min(barW, (row.limit / max) * barW);
      out += `<line x1="${markX}" y1="${y - 2}" x2="${markX}" y2="${y + 18}" stroke="#b3402e" stroke-width="2" />`;
    }
    out += `<text x="${labelW + barW + 8}" y="${y + 14}" font-size="13" fill="#1b2a4a" font-weight="600">$${row.value.toLocaleString('en-US')}</text>`;
  });
  out += '</svg>';
  return out;
}

// The 50/30/20 allocation bar: one row of ledger segments, each width
// proportional to its share of take-home pay, so the segments and their
// labels always add up to the whole month. The bar carries no text of its
// own: the labels live in HTML beside it, where they stay readable at a
// phone's width instead of shrinking with the picture.
export function allocationBar(parts) {
  const width = 720;
  const height = 34;
  const total = parts.reduce((sum, part) => sum + part.value, 0);
  let x = 0;
  let out = `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Fifty thirty twenty allocation bar">`;
  for (const part of parts) {
    const w = (part.value / total) * width;
    out += `<rect x="${x}" y="0" width="${w}" height="34" fill="${part.color}" />`;
    x += w;
  }
  out += '</svg>';
  return out;
}

// Monthly trend: grouped vertical bars for spending and saving across the
// months the reports section shows, with a faint income line above them.
export function trendBars(months) {
  const width = 680;
  const height = 260;
  const padL = 44;
  const padB = 28;
  const padT = 18;
  const plotW = width - padL - 8;
  const plotH = height - padT - padB;
  const max = Math.max(...months.map((m) => m.income)) * 1.05;
  const groupW = plotW / months.length;
  const barW = Math.min(26, (groupW - 24) / 2);
  let out = `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Monthly trend chart">`;
  for (let g = 0; g <= 4; g += 1) {
    const value = Math.round((max / 4) * g);
    const y = padT + plotH - (value / max) * plotH;
    out += `<line x1="${padL}" y1="${y}" x2="${width - 8}" y2="${y}" stroke="#dbe3ee" stroke-width="1" />`;
    out += `<text x="${padL - 6}" y="${y + 4}" font-size="11" text-anchor="end" fill="#4a5568">$${value.toLocaleString('en-US')}</text>`;
  }
  months.forEach((m, i) => {
    const cx = padL + groupW * i + groupW / 2;
    const spentH = (m.spent / max) * plotH;
    const savedH = (m.saved / max) * plotH;
    const incomeY = padT + plotH - (m.income / max) * plotH;
    out += `<rect x="${cx - barW - 2}" y="${padT + plotH - spentH}" width="${barW}" height="${spentH}" fill="#1b2a4a" />`;
    out += `<rect x="${cx + 2}" y="${padT + plotH - savedH}" width="${barW}" height="${savedH}" fill="#1e6b3a" />`;
    out += `<line x1="${cx - barW - 2}" y1="${incomeY}" x2="${cx + barW + 2}" y2="${incomeY}" stroke="#b3402e" stroke-width="2" />`;
    out += `<text x="${cx}" y="${height - 8}" font-size="12" text-anchor="middle" fill="#1b2a4a">${esc(m.month)}</text>`;
  });
  out += `<text x="${padL}" y="${height - 8}" font-size="11" fill="#4a5568"></text>`;
  out += '</svg>';
  return out;
}

// A thin progress line for a savings goal: track, fill, and the percentage.
export function goalBar(saved, target, color) {
  const width = 300;
  const pct = Math.min(100, Math.round((saved / target) * 100));
  const fillW = Math.max(2, (pct / 100) * width);
  return `<svg viewBox="0 0 ${width} 14" width="100%" role="img" aria-label="${pct} percent saved">`
    + `<rect x="0" y="0" width="${width}" height="14" fill="#e8edf3" />`
    + `<rect x="0" y="0" width="${fillW}" height="14" fill="${color}" />`
    + '</svg>';
}
