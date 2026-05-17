import toast from 'react-hot-toast';

const API_BASE = '/api/invoice';

/**
 * Send invoice data to server and download the resulting PDF.
 */
export async function downloadPDF(invoiceData) {
  const toastId = toast.loading('Generating PDF…');

  try {
    const res = await fetch(`${API_BASE}/pdf`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(invoiceData),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Unknown error' }));
      throw new Error(err.error || `Server error ${res.status}`);
    }

    const blob = await res.blob();
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `invoice-${invoiceData.invoiceNumber || 'draft'}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    toast.success('PDF downloaded!', { id: toastId });
  } catch (err) {
    toast.error(err.message || 'Failed to generate PDF', { id: toastId });
    throw err;
  }
}

/**
 * Format a number as currency string.
 */
export function formatCurrency(value, currency = '$') {
  const num = parseFloat(value) || 0;
  return `${currency}${num.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}

/**
 * Calculate invoice totals from data object.
 */
export function calcTotals(data) {
  const subtotal   = (data.items || []).reduce((s, it) => s + (it.quantity * it.unitPrice), 0);
  const tax        = subtotal * ((data.taxRate || 0) / 100);
  const discount   = data.discount || 0;
  const grandTotal = subtotal + tax - discount;
  const amountDue  = grandTotal - (data.advancePaid || 0);
  return { subtotal, tax, discount, grandTotal, amountDue };
}
