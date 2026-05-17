import React from 'react';
import styles from './Field.module.css';

export default function Field({ label, children, className = '' }) {
  return (
    <div className={`${styles.field} ${className}`}>
      {label && <label className={styles.label}>{label}</label>}
      {children}
    </div>
  );
}
