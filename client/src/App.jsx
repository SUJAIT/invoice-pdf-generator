import React, { useState, useCallback } from 'react';
import InvoiceForm from './components/InvoiceForm';
import InvoicePreview from './components/InvoicePreview';
import Header from './components/Header';
import { DEFAULT_INVOICE } from './utils/defaults';
import { downloadPDF } from './utils/api';
import styles from './styles/App.module.css';

export default function App() {
  const [invoiceData, setInvoiceData] = useState(DEFAULT_INVOICE);
  const [isDownloading, setIsDownloading] = useState(false);

  const handleChange = useCallback((updates) => {
    setInvoiceData((prev) => ({ ...prev, ...updates }));
  }, []);

  const handleDownload = useCallback(async () => {
    setIsDownloading(true);
    try {
      await downloadPDF(invoiceData);
    } finally {
      setIsDownloading(false);
    }
  }, [invoiceData]);

  const handleReset = useCallback(() => {
    if (window.confirm('Reset all fields to defaults?')) {
      setInvoiceData(DEFAULT_INVOICE);
    }
  }, []);

  return (
    <div className={styles.layout}>
      <div className={styles.formPanel}>
        <Header />
        <InvoiceForm
          data={invoiceData}
          onChange={handleChange}
          onDownload={handleDownload}
          onReset={handleReset}
          isDownloading={isDownloading}
        />
      </div>
      <div className={styles.previewPanel}>
        <p className={styles.previewLabel}>Live Preview</p>
        <InvoicePreview data={invoiceData} />
      </div>
    </div>
  );
}
