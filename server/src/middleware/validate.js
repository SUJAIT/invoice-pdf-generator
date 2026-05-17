/**
 * Validates incoming invoice payload.
 * Attaches sanitized defaults so downstream code never has to guard against nulls.
 */
function validateInvoice(req, res, next) {
  const body = req.body;

  if (!body || typeof body !== 'object') {
    return res.status(400).json({ error: 'Request body must be a JSON object.' });
  }

  // Ensure items array exists and each item has required shape
  if (!Array.isArray(body.items) || body.items.length === 0) {
    return res.status(400).json({ error: 'Invoice must contain at least one line item.' });
  }

  // Sanitize items
  body.items = body.items.map((item, idx) => ({
    name: String(item.name || `Item ${idx + 1}`).slice(0, 200),
    description: String(item.description || '').slice(0, 500),
    quantity: Math.max(0, parseFloat(item.quantity) || 0),
    unitPrice: Math.max(0, parseFloat(item.unitPrice) || 0),
  }));

  // Sanitize numeric totals
  body.taxRate = Math.max(0, Math.min(100, parseFloat(body.taxRate) || 0));
  body.discount = Math.max(0, parseFloat(body.discount) || 0);
  body.advancePaid = Math.max(0, parseFloat(body.advancePaid) || 0);

  // Sanitize strings with safe defaults
  body.invoiceNumber = String(body.invoiceNumber || 'INV-001').slice(0, 50);
  body.currency = String(body.currency || '$').slice(0, 5);

  // Allow invoice status including Cash on Delivery (COD)
  body.status = ['pending', 'paid', 'overdue', 'cod'].includes(body.status)
    ? body.status
    : 'pending';

  next();
}

module.exports = { validateInvoice };