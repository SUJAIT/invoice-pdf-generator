import React from 'react';
import styles from './Header.module.css';

export default function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.logoMark}>I</div>
      <div>
        <h1 className={styles.title}>Invoice Studio</h1>
        <p className={styles.sub}>Build &amp; export professional invoices</p>
      </div>
    </header>
  );
}
