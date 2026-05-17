'use strict';

/**
 * Escape HTML to prevent XSS in generated documents.
 */
function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Format currency value.
 */
function fmt(value, currency = '$') {
  const num = parseFloat(value) || 0;
  return `${currency}${num.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}

/**
 * Format date string to readable format.
 */
function fmtDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

/**
 * Calculate invoice totals.
 */
function calcTotals(data) {
  const subtotal = data.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const tax = subtotal * (data.taxRate / 100);
  const discount = data.discount || 0;
  const grandTotal = subtotal + tax - discount;
  const amountDue = grandTotal - (data.advancePaid || 0);
  return { subtotal, tax, discount, grandTotal, amountDue };
}

/**
 * Status badge HTML.
 */
function statusBadge(status) {
  const map = {
    paid: { cls: 'badge-paid', icon: '✓', label: 'Paid' },
    overdue: { cls: 'badge-overdue', icon: '!', label: 'Overdue' },
    pending: { cls: 'badge-pending', icon: '◷', label: 'Pending' },
        cod: {
      cls: 'badge-cod',
      icon: '💵',
      label: 'Cash on Delivery'
    }
  };
  const s = map[status] || map.pending;
  return `<span class="status-badge ${s.cls}">${s.icon} ${s.label}</span>`;
}

/**
 * Build the complete invoice HTML document.
 * Used both for PDF generation (full HTML doc) and preview snippets.
 */
function buildInvoiceHTML(data, options = {}) {
  const { fullDocument = true } = options;
  const t = calcTotals(data);
  const cur = data.currency || '$';

  const itemRows = data.items.map((item) => `
    <tr class="item-row">
      <td class="item-name-cell">
        <span class="item-name">${esc(item.name)}</span>
        ${item.description ? `<span class="item-desc">${esc(item.description)}</span>` : ''}
      </td>
      <td class="num-cell">${item.quantity}</td>
      <td class="num-cell">${fmt(item.unitPrice, cur)}</td>
      <td class="num-cell item-total">${fmt(item.quantity * item.unitPrice, cur)}</td>
    </tr>
  `).join('');

  const taxRow = data.taxRate > 0
    ? `<div class="total-line"><span>Tax (${data.taxRate}%)</span><span>${fmt(t.tax, cur)}</span></div>` : '';

  const discRow = t.discount > 0
    ? `<div class="total-line"><span>Discount</span><span>−${fmt(t.discount, cur)}</span></div>` : '';

  const advRow = data.advancePaid > 0
    ? `<div class="total-line adv-line"><span>Advanced Paid</span><span>${fmt(data.advancePaid, cur)}</span></div>
       <div class="total-line due-line"><span>Amount Due</span><span>${fmt(t.amountDue, cur)}</span></div>` : '';

  const body = `
    <div class="invoice-sheet">

      <!-- HEADER -->
      <div class="inv-header">
        <div class="inv-brand">
          <div class="brand-name">${esc(data.business?.name || 'Your Business')}</div>
          <div class="brand-tagline">${esc(data.business?.tagline || '')}</div>
          ${statusBadge(data.status)}
        </div>
        <div class="inv-meta">
          <div class="meta-label">Invoice</div>
          <div class="meta-number">${esc(data.invoiceNumber)}</div>
          <div class="meta-date">Issued: ${fmtDate(data.issueDate)}</div>
          <div class="meta-date">Due: ${fmtDate(data.dueDate)}</div>
        </div>
      </div>

      <div class="gold-stripe"></div>

      <!-- ADDRESSES -->
      <div class="inv-addresses">
        <div class="addr-block">
          <div class="addr-label">From</div>
          <div class="addr-name">${esc(data.business?.name || '')}</div>
          <div class="addr-detail">
            ${esc(data.business?.address || '')}<br>
            ${esc(data.business?.email || '')}<br>
            ${esc(data.business?.phone || '')}
          </div>
        </div>
        <div class="addr-block addr-right">
          <div class="addr-label">Bill To</div>
          <div class="addr-name">${esc(data.client?.name || '')}</div>
          <div class="addr-detail">
            ${data.client?.company ? `${esc(data.client.company)}<br>` : ''}
            ${esc(data.client?.address || '')}<br>
            ${esc(data.client?.email || '')}<br>
            ${esc(data.client?.phone || '')}
          </div>
        </div>
      </div>

      <!-- ITEMS TABLE -->
      <div class="inv-items">
        <table>
          <thead>
            <tr>
              <th class="th-item">Item</th>
              <th class="th-num">Qty</th>
              <th class="th-num">Unit Price</th>
              <th class="th-num">Total</th>
            </tr>
          </thead>
          <tbody>
            ${itemRows}
          </tbody>
        </table>
      </div>

      <!-- FOOTER: NOTES + TOTALS -->
      <div class="inv-footer">
        <div class="inv-notes">
          <div class="notes-label">Notes &amp; Terms</div>
          <div class="notes-text">${esc(data.notes || '').replace(/\n/g, '<br>')}</div>
        </div>
        <div class="inv-totals">
          <div class="total-line"><span>Subtotal</span><span>${fmt(t.subtotal, cur)}</span></div>
          ${taxRow}
          ${discRow}
          <div class="total-divider"></div>
          <div class="grand-total-box">
            <span class="gt-label">Grand Total</span>
            <span class="gt-value">${fmt(t.grandTotal, cur)}</span>
          </div>
          ${advRow}
        </div>
      </div>

      <!-- BOTTOM BAR -->
      <div class="inv-bottom">
        <div class="bottom-thanks">Thank you for your order and for shopping with us</div>
        <div class="bottom-contact">
          ${esc(data.business?.email || '')}<br>
          ${esc(data.business?.phone || '')}
        </div>
      </div>

    </div>
  `;

  if (!fullDocument) return body;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Invoice ${esc(data.invoiceNumber)}</title>
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=DM+Sans:wght@300;400;500;600&display=swap" rel="stylesheet">
  <style>${getStyles()}</style>
</head>
<body>
  ${body}
</body>
</html>`;
}

/**
 * All invoice CSS in one place.
 */
function getStyles() {
  return `
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
  --gold: #C9A84C;
  --gold-light: #F5E6C3;
  --gold-dark: #9A7535;
  --ink: #4A3093;
  --ink-mid: #5E46A8;
  --ink-soft: #7A6AAE;
}

    body {
      font-family: 'DM Sans', system-ui, sans-serif;
      background: #E8E4D8;
      display: flex;
      justify-content: center;
      padding: 2rem;
      color: var(--ink);
    }

 .invoice-sheet {
  width: 210mm;
  min-height: 297mm;
  background: #fff;
  border-radius: 0;
  overflow: hidden;
  box-shadow: none;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
}

    /* HEADER */
  .inv-header {
  background: #4A3093;
  padding: 44px 52px 36px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

    .brand-name {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 28px;
      font-weight: 700;
      color: #fff;
      line-height: 1;
    }

    .brand-tagline {
      font-size: 11px;
      color: rgba(255,255,255,0.4);
      margin-top: 5px;
      letter-spacing: 0.06em;
    }

    .status-badge {
      display: inline-block;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      padding: 4px 12px;
      border-radius: 20px;
      margin-top: 12px;
    }

    .badge-pending {
      background: rgba(201,168,76,0.15);
      border: 1px solid rgba(201,168,76,0.4);
      color: var(--gold);
    }
      .badge-cod {
  background: rgba(255, 193, 7, 0.15);
  border: 1px solid rgba(255, 193, 7, 0.4);
  color: #B7791F;
}

    .badge-paid {
      background: rgba(39,174,96,0.12);
      border: 1px solid rgba(39,174,96,0.35);
      color: #1A7A3F;
    }

    .badge-overdue {
      background: rgba(192,57,43,0.12);
      border: 1px solid rgba(192,57,43,0.35);
      color: #C0392B;
    }

    .inv-meta { text-align: right; }

    .meta-label {
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: var(--gold);
      margin-bottom: 6px;
    }

    .meta-number {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 22px;
      color: #fff;
      font-weight: 600;
    }

    .meta-date {
      font-size: 11px;
      color: rgba(255,255,255,0.45);
      margin-top: 5px;
    }

    .gold-stripe {
      height: 4px;
      background: linear-gradient(90deg, var(--gold-dark) 0%, #F5D48A 50%, var(--gold-dark) 100%);
    }

    /* ADDRESSES */
    .inv-addresses {
      display: flex;
    }

    .addr-block {
      flex: 1;
      padding: 30px 52px;
      border-bottom: 1px solid #EEEEEE;
    }

    .addr-right {
      border-left: 1px solid #EEEEEE;
    }

    .addr-label {
      font-size: 9px;
      font-weight: 700;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      color: var(--gold);
      margin-bottom: 10px;
    }

    .addr-name {
      font-size: 15px;
      font-weight: 600;
      color: var(--ink);
      margin-bottom: 5px;
    }

    .addr-detail {
      font-size: 12px;
      color: var(--ink-soft);
      line-height: 1.8;
    }

    /* ITEMS */
    .inv-items {
      padding: 0 52px;
    }

    .inv-items table {
      width: 100%;
      border-collapse: collapse;
    }

    .inv-items thead tr {
      border-bottom: 1px solid #EEEEEE;
    }

    .inv-items th {
      font-size: 9px;
      font-weight: 700;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      color: var(--ink-soft);
      padding: 12px 0 10px;
    }

    .th-item { text-align: left; }
    .th-num { text-align: right; }

    .item-row {
      border-bottom: 1px solid #F5F5F5;
    }

    .item-name-cell {
      padding: 15px 0;
      display: flex;
      flex-direction: column;
    }

    .item-name {
      font-size: 13px;
      font-weight: 500;
      color: var(--ink);
      display: block;
    }

    .item-desc {
      font-size: 11px;
      color: var(--ink-soft);
      margin-top: 2px;
      display: block;
    }

    .num-cell {
      text-align: right;
      font-size: 13px;
      color: var(--ink-mid);
      padding: 15px 0;
      vertical-align: top;
    }

    .item-total {
      font-weight: 600;
      color: var(--ink);
    }

    /* FOOTER */
    .inv-footer {
      display: flex;
    }

    .inv-notes {
      flex: 1;
      padding: 28px 52px;
      border-top: 1px solid #EEEEEE;
      border-right: 1px solid #EEEEEE;
    }

    .notes-label {
      font-size: 9px;
      font-weight: 700;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      color: var(--gold);
      margin-bottom: 10px;
    }

    .notes-text {
      font-size: 12px;
      color: var(--ink-soft);
      line-height: 1.8;
    }

    .inv-totals {
      flex: 1;
      padding: 28px 52px;
      border-top: 1px solid #EEEEEE;
    }

    .total-line {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 5px 0;
      font-size: 12px;
      color: var(--ink-soft);
    }

    .total-line span:last-child {
      font-size: 13px;
      color: var(--ink-mid);
    }

    .total-divider {
      border: none;
      border-top: 1px solid #EEEEEE;
      margin: 10px 0;
    }

    .grand-total-box {
      display: flex;
      justify-content: space-between;
      align-items: center;
        background: #4A3093;
      border-radius: 8px;
      padding: 14px 18px;
      margin-top: 4px;
    }

    .gt-label {
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: rgba(255,255,255,0.55);
    }

    .gt-value {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 24px;
      color: var(--gold);
      font-weight: 700;
    }

    .adv-line {
      margin-top: 10px;
      color: var(--ink-soft);
    }

    .due-line {
      font-weight: 600;
    }

    .due-line span:first-child { color: var(--ink); }
    .due-line span:last-child { color: var(--gold-dark); font-size: 15px !important; font-weight: 700; }

    /* BOTTOM */
.inv-bottom {
  margin-top: auto;
  background: var(--surface-alt);
  padding: 20px 52px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid #EEEEEE;
}

    .bottom-thanks {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 15px;
      color: var(--ink-mid);
      font-style: italic;
    }

    .bottom-contact {
      font-size: 11px;
      color: var(--ink-soft);
      text-align: right;
      line-height: 1.7;
    }

@media print {
  @page {
    size: A4;
    margin: 0;
  }

  html,
  body {
    width: 210mm;
    height: 297mm;
    margin: 0;
    padding: 0;
    background: #fff;
  }

  .invoice-sheet {
    width: 210mm;
    min-height: 297mm;
    margin: 0;
    box-shadow: none;
    border-radius: 0;
  }
}
  `;
}

module.exports = { buildInvoiceHTML, calcTotals, getStyles };
