import React from 'react';
import { formatCurrency } from '../utils/api';
import styles from './LineItems.module.css';

export default function LineItems({ items, currency, onAdd, onUpdate, onRemove }) {
  return (
    <div className={styles.wrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th className={styles.thName}>Item / Description</th>
            <th className={styles.thNum}>Qty</th>
            <th className={styles.thNum}>Unit Price</th>
            <th className={styles.thNum}>Amount</th>
            <th className={styles.thDel} />
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className={styles.row}>
              <td className={styles.tdName}>
                <input
                  className={styles.nameInput}
                  value={item.name}
                  onChange={(e) => onUpdate(item.id, 'name', e.target.value)}
                  placeholder="Item name"
                />
                <input
                  className={styles.descInput}
                  value={item.description}
                  onChange={(e) => onUpdate(item.id, 'description', e.target.value)}
                  placeholder="Description (optional)"
                />
              </td>
              <td className={styles.tdNum}>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={item.quantity}
                  onChange={(e) => onUpdate(item.id, 'quantity', parseFloat(e.target.value) || 0)}
                  className={styles.numInput}
                />
              </td>
              <td className={styles.tdNum}>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={item.unitPrice}
                  onChange={(e) => onUpdate(item.id, 'unitPrice', parseFloat(e.target.value) || 0)}
                  className={styles.numInput}
                />
              </td>
              <td className={styles.tdAmt}>
                {formatCurrency(item.quantity * item.unitPrice, currency)}
              </td>
              <td className={styles.tdDel}>
                <button
                  className={styles.delBtn}
                  onClick={() => onRemove(item.id)}
                  title="Remove item"
                  aria-label="Remove line item"
                >
                  <i className="ti ti-x" aria-hidden="true" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <button className={styles.addBtn} onClick={onAdd}>
        <i className="ti ti-plus" aria-hidden="true" />
        Add Line Item
      </button>
    </div>
  );
}
