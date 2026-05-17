import React, { useMemo } from 'react';
import { calcTotals, formatCurrency } from '../utils/api';
import styles from './InvoicePreview.module.css';

function fmtDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

function StatusBadge({ status }) {
  const map = {
    paid: {
      cls: styles.badgePaid,
      icon: 'ti-check',
      label: 'Paid'
    },
    overdue: {
      cls: styles.badgeOverdue,
      icon: 'ti-alert-circle',
      label: 'Overdue'
    },
    pending: {
      cls: styles.badgePending,
      icon: 'ti-clock',
      label: 'Pending'
    },
    cod: {
      cls: styles.badgeCod,
      icon: 'ti-wallet',
      label: 'Cash on Delivery'
    }
  };

  const s = map[status] || map.pending;
  return (
    <span className={`${styles.badge} ${s.cls}`}>
      <i className={`ti ${s.icon}`} aria-hidden="true" />
      {s.label}
    </span>
  );
}

export default function InvoicePreview({ data }) {
  const totals = useMemo(() => calcTotals(data), [data]);
  const cur    = data.currency || '$';

  return (
    <div className={styles.sheet}>
      {/* TOP */}
      <div className={styles.top}>
        <div className={styles.brand}>
          <div className={styles.brandName}>{data.business.name || 'Your Business'}</div>
          <div className={styles.brandTag}>{data.business.tagline}</div>
          <StatusBadge status={data.status} />
        </div>
        <div className={styles.meta}>
          <div className={styles.metaLabel}>Invoice</div>
          <div className={styles.metaNum}>{data.invoiceNumber}</div>
          <div className={styles.metaDate}>Issued: {fmtDate(data.issueDate)}</div>
          <div className={styles.metaDate}>Due: {fmtDate(data.dueDate)}</div>
        </div>
      </div>

      <div className={styles.goldStripe} />

      {/* ADDRESSES */}
      <div className={styles.addresses}>
        <div className={styles.addrBlock}>
          <div className={styles.addrLabel}>From</div>
          <div className={styles.addrName}>{data.business.name}</div>
          <div className={styles.addrDetail}>
            {data.business.address && <>{data.business.address}<br /></>}
            {data.business.email && <>{data.business.email}<br /></>}
            {data.business.phone}
          </div>
        </div>
        <div className={`${styles.addrBlock} ${styles.addrRight}`}>
          <div className={styles.addrLabel}>Bill To</div>
          <div className={styles.addrName}>{data.client.name}</div>
          <div className={styles.addrDetail}>
            {data.client.company && <>{data.client.company}<br /></>}
            {data.client.address && <>{data.client.address}<br /></>}
            {data.client.email && <>{data.client.email}<br /></>}
            {data.client.phone}
          </div>
        </div>
      </div>

      {/* ITEMS */}
      <div className={styles.items}>
        <table className={styles.itemsTable}>
          <thead>
            <tr>
              <th className={styles.thItem}>Item</th>
              <th className={styles.thNum}>Qty</th>
              <th className={styles.thNum}>Unit Price</th>
              <th className={styles.thNum}>Total</th>
            </tr>
          </thead>
          <tbody>
            {data.items.map((item) => (
              <tr key={item.id} className={styles.itemRow}>
                <td className={styles.itemCell}>
                  <span className={styles.itemName}>{item.name || <em style={{color:'#ccc'}}>Unnamed item</em>}</span>
                  {item.description && <span className={styles.itemDesc}>{item.description}</span>}
                </td>
                <td className={styles.numCell}>{item.quantity}</td>
                <td className={styles.numCell}>{formatCurrency(item.unitPrice, cur)}</td>
                <td className={`${styles.numCell} ${styles.itemTotal}`}>{formatCurrency(item.quantity * item.unitPrice, cur)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* FOOTER */}
      <div className={styles.footer}>
        <div className={styles.notes}>
          <div className={styles.notesLabel}>Notes &amp; Terms</div>
          <div className={styles.notesText}>
            {(data.notes || '').split('\n').map((line, i) => (
              <React.Fragment key={i}>{line}<br /></React.Fragment>
            ))}
          </div>
        </div>
        <div className={styles.totals}>
          <div className={styles.totalLine}>
            <span>Subtotal</span><span>{formatCurrency(totals.subtotal, cur)}</span>
          </div>
          {data.taxRate > 0 && (
            <div className={styles.totalLine}>
              <span>Tax ({data.taxRate}%)</span><span>{formatCurrency(totals.tax, cur)}</span>
            </div>
          )}
          {totals.discount > 0 && (
            <div className={styles.totalLine}>
              <span>Discount</span><span>−{formatCurrency(totals.discount, cur)}</span>
            </div>
          )}
          <div className={styles.divider} />
          <div className={styles.grandTotal}>
            <span className={styles.gtLabel}>Grand Total</span>
            <span className={styles.gtVal}>{formatCurrency(totals.grandTotal, cur)}</span>
          </div>
          {data.advancePaid > 0 && (
            <>
              <div className={`${styles.totalLine} ${styles.advLine}`}>
                <span>Advanced Paid</span><span>{formatCurrency(data.advancePaid, cur)}</span>
              </div>
              <div className={`${styles.totalLine} ${styles.dueLine}`}>
                <span>Amount Due</span><span>{formatCurrency(totals.amountDue, cur)}</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* BOTTOM */}
      <div className={styles.bottom}>
<div className={styles.thanks}>
  Thank you for your order and for shopping with us
</div>
        <div className={styles.contact}>
          {data.business.email}<br />
          {data.business.phone}
        </div>
      </div>
    </div>
  );
}
