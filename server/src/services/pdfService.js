'use strict';

const puppeteer = require('puppeteer');
const { buildInvoiceHTML } = require('./templateService');

let browserInstance = null;

/**
 * Get or create a shared Puppeteer browser instance.
 * Reusing the browser avoids the overhead of launching a new process per request.
 */
async function getBrowser() {
  if (browserInstance && browserInstance.isConnected()) {
    return browserInstance;
  }
  browserInstance = await puppeteer.launch({
    headless: 'new',
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
      '--font-render-hinting=none',
    ],
  });

  // Clean up on process exit
  process.on('exit', () => { browserInstance?.close(); });
  process.on('SIGINT', () => { browserInstance?.close(); process.exit(0); });
  process.on('SIGTERM', () => { browserInstance?.close(); process.exit(0); });

  return browserInstance;
}

/**
 * Generate a PDF buffer from invoice data.
 * @param {object} invoiceData  Validated invoice payload
 * @returns {Buffer}            PDF binary buffer
 */
async function generatePDF(invoiceData) {
  const html = buildInvoiceHTML(invoiceData, { fullDocument: true });

  const browser = await getBrowser();
  const page = await browser.newPage();

  try {
    // Load Google Fonts before rendering
    await page.setExtraHTTPHeaders({ 'Accept-Language': 'en-US,en;q=0.9' });

    await page.setContent(html, {
      waitUntil: ['networkidle0', 'domcontentloaded'],
      timeout: 30_000,
    });

    // Wait for Playfair Display to load
    await page.evaluateHandle('document.fonts.ready');

    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '0', right: '0', bottom: '0', left: '0' },
      preferCSSPageSize: false,
    });

    return pdfBuffer;
  } finally {
    await page.close();
  }
}

module.exports = { generatePDF };
