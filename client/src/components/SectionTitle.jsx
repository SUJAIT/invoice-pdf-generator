import React from 'react';
import styles from './SectionTitle.module.css';

export default function SectionTitle({ icon, children }) {
  return (
    <div className={styles.title}>
      {icon && <i className={`ti ${icon}`} aria-hidden="true" />}
      <span>{children}</span>
    </div>
  );
}
