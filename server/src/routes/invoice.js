const express = require('express');
const router = express.Router();
const { generatePDF } = require('../services/pdfService');
const { validateInvoice } = require('../middleware/validate');

// POST /api/invoice/pdf  →  returns PDF binary
router.post('/pdf', validateInvoice, async (req, res) => {
  try {
    const invoiceData = req.body;
    const pdfBuffer = await generatePDF(invoiceData);

    const filename = `invoice-${invoiceData.invoiceNumber || 'draft'}.pdf`;
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length': pdfBuffer.length,
    });
    res.send(pdfBuffer);
  } catch (err) {
    console.error('PDF generation error:', err);
    res.status(500).json({ error: 'Failed to generate PDF', details: err.message });
  }
});

// POST /api/invoice/preview  →  returns HTML string for preview
router.post('/preview', validateInvoice, async (req, res) => {
  try {
    const { buildInvoiceHTML } = require('../services/templateService');
    const html = buildInvoiceHTML(req.body);
    res.json({ html });
  } catch (err) {
    res.status(500).json({ error: 'Failed to render preview', details: err.message });
  }
});

module.exports = router;
