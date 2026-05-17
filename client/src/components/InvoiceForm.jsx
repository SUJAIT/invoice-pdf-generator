import React, { useCallback } from 'react';
import { v4 as uuid } from 'uuid';
import toast from 'react-hot-toast';
import SectionTitle from './SectionTitle';
import Field from './Field';
import LineItems from './LineItems';
import { CURRENCIES, STATUSES, makeItem } from '../utils/defaults';
import { calcTotals, formatCurrency } from '../utils/api';
import styles from './InvoiceForm.module.css';

export default function InvoiceForm({ data, onChange, onDownload, onReset, isDownloading }) {
  const set = useCallback((key, value) => onChange({ [key]: value }), [onChange]);

  const setBiz = useCallback((key, value) => {
    onChange({ business: { ...data.business, [key]: value } });
  }, [data.business, onChange]);

  const setCli = useCallback((key, value) => {
    onChange({ client: { ...data.client, [key]: value } });
  }, [data.client, onChange]);

  const addItem = useCallback(() => {
    onChange({ items: [...data.items, makeItem()] });
  }, [data.items, onChange]);

  const updateItem = useCallback((id, key, value) => {
    onChange({
      items: data.items.map((it) => it.id === id ? { ...it, [key]: value } : it),
    });
  }, [data.items, onChange]);

  const removeItem = useCallback((id) => {
    if (data.items.length === 1) {
      toast.error('Invoice must have at least one item.');
      return;
    }
    onChange({ items: data.items.filter((it) => it.id !== id) });
  }, [data.items, onChange]);

  const totals = calcTotals(data);
  const cur = data.currency || '$';

  return (
    <div className={styles.wrapper}>
      <div className={styles.scrollArea}>

        {/* BUSINESS */}
        <SectionTitle icon="ti-building">Your Business</SectionTitle>
        <div className={styles.row}>
          <Field label="Business Name" className={styles.full}>
            <input value={data.business.name} onChange={(e) => setBiz('name', e.target.value)} placeholder="Acme Corp" />
          </Field>
        </div>
        <div className={styles.row}>
          <Field label="Tagline / Industry">
            <input value={data.business.tagline} onChange={(e) => setBiz('tagline', e.target.value)} placeholder="Design Agency" />
          </Field>
          <Field label="Email">
            <input type="email" value={data.business.email} onChange={(e) => setBiz('email', e.target.value)} placeholder="hello@example.com" />
          </Field>
        </div>
        <div className={styles.row}>
          <Field label="Phone">
            <input value={data.business.phone} onChange={(e) => setBiz('phone', e.target.value)} placeholder="+1 (000) 000-0000" />
          </Field>
          <Field label="Address" className={styles.full}>
            <input value={data.business.address} onChange={(e) => setBiz('address', e.target.value)} placeholder="123 Main St, City" />
          </Field>
        </div>

        {/* INVOICE DETAILS */}
        <SectionTitle icon="ti-receipt">Invoice Details</SectionTitle>
        <div className={styles.row}>
          <Field label="Invoice #">
            <input value={data.invoiceNumber} onChange={(e) => set('invoiceNumber', e.target.value)} />
          </Field>
          <Field label="Currency">
            <select value={data.currency} onChange={(e) => set('currency', e.target.value)}>
              {CURRENCIES.map((c) => (
                <option key={c.symbol} value={c.symbol}>{c.label}</option>
              ))}
            </select>
          </Field>
        </div>
        <div className={styles.row}>
          <Field label="Issue Date">
            <input type="date" value={data.issueDate} onChange={(e) => set('issueDate', e.target.value)} />
          </Field>
          <Field label="Due Date">
            <input type="date" value={data.dueDate} onChange={(e) => set('dueDate', e.target.value)} />
          </Field>
          <Field label="Status">
            <select value={data.status} onChange={(e) => set('status', e.target.value)}>
              {STATUSES.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </Field>
        </div>

        {/* CLIENT */}
        <SectionTitle icon="ti-user">Bill To</SectionTitle>
        <div className={styles.row}>
          <Field label="Client Name">
            <input value={data.client.name} onChange={(e) => setCli('name', e.target.value)} placeholder="Jane Doe" />
          </Field>
          <Field label="Company">
            <input value={data.client.company} onChange={(e) => setCli('company', e.target.value)} placeholder="Client Co." />
          </Field>
        </div>
        <div className={styles.row}>
          <Field label="Email">
            <input type="email" value={data.client.email} onChange={(e) => setCli('email', e.target.value)} placeholder="client@example.com" />
          </Field>
          <Field label="Phone">
            <input value={data.client.phone} onChange={(e) => setCli('phone', e.target.value)} placeholder="+1 (000) 000-0000" />
          </Field>
        </div>
        <div className={styles.row}>
          <Field label="Address" className={styles.full}>
            <input value={data.client.address} onChange={(e) => setCli('address', e.target.value)} placeholder="456 Client Ave, City" />
          </Field>
        </div>

        {/* LINE ITEMS */}
        <SectionTitle icon="ti-package">Line Items</SectionTitle>
        <LineItems
          items={data.items}
          currency={cur}
          onAdd={addItem}
          onUpdate={updateItem}
          onRemove={removeItem}
        />

        {/* TOTALS */}
        <SectionTitle icon="ti-calculator">Totals</SectionTitle>
        <div className={styles.totalsGrid}>
          <div className={styles.totalControl}>
            <label>Tax Rate (%)</label>
            <input
              type="number" min="0" max="100" step="0.1"
              value={data.taxRate}
              onChange={(e) => set('taxRate', parseFloat(e.target.value) || 0)}
            />
          </div>
          <div className={styles.totalVal}>
            <span>Tax</span>
            <strong>{formatCurrency(totals.tax, cur)}</strong>
          </div>
          <div className={styles.totalControl}>
            <label>Discount ({cur})</label>
            <input
              type="number" min="0" step="0.01"
              value={data.discount}
              onChange={(e) => set('discount', parseFloat(e.target.value) || 0)}
            />
          </div>
          <div className={styles.totalVal}>
            <span>Subtotal</span>
            <strong>{formatCurrency(totals.subtotal, cur)}</strong>
          </div>
          <div className={styles.totalControl}>
            <label>Advanced Paid ({cur})</label>
            <input
              type="number" min="0" step="0.01"
              value={data.advancePaid}
              onChange={(e) => set('advancePaid', parseFloat(e.target.value) || 0)}
            />
          </div>
          <div className={`${styles.totalVal} ${styles.grandTotal}`}>
            <span>Amount Due</span>
            <strong>{formatCurrency(totals.amountDue, cur)}</strong>
          </div>
        </div>

        {/* NOTES */}
        <SectionTitle icon="ti-notes">Notes &amp; Terms</SectionTitle>
        <div className={styles.row}>
          <Field label="" className={styles.full}>
            <textarea
              rows={4}
              value={data.notes}
              onChange={(e) => set('notes', e.target.value)}
              placeholder="Payment terms, bank details, thank-you message…"
            />
          </Field>
        </div>

        <div style={{ height: '1rem' }} />
      </div>

      {/* STICKY ACTIONS */}
      <div className={styles.actions}>
        <button className={styles.btnPdf} onClick={onDownload} disabled={isDownloading}>
          <i className="ti ti-file-download" aria-hidden="true" />
          {isDownloading ? 'Generating…' : 'Download PDF'}
        </button>
        <button className={styles.btnReset} onClick={onReset} title="Reset form">
          <i className="ti ti-refresh" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
