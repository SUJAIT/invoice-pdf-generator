# Invoice Studio

A professional invoice generator built with **React + Vite** (frontend) and **Node.js + Express** (backend), with true PDF export via **Puppeteer**.

---

## Stack

| Layer    | Technology                        |
|----------|-----------------------------------|
| Frontend | React 18, Vite 5, CSS Modules     |
| Backend  | Node.js, Express 4, Puppeteer 21  |
| PDF      | Puppeteer (headless Chromium)     |
| Fonts    | Playfair Display + DM Sans        |

---

## Quick Start

### 1. Install dependencies

```bash
# From the project root
npm install
cd server && npm install
cd ../client && npm install
```

### 2. Configure environment

```bash
cp server/.env.example server/.env
# Edit server/.env if needed
```

### 3. Run in development

```bash
# From project root — starts both server (3001) and client (5173)
npm run dev
```

Open **http://localhost:5173**

---

## Production Build

```bash
# Build the React client
npm run build

# Start the server (serves built client + API)
NODE_ENV=production npm run start
```

Open **http://localhost:3001**

---

## Project Structure

```
invoice-studio/
├── package.json              # Workspace root
├── server/
│   ├── package.json
│   └── src/
│       ├── index.js          # Express entry point
│       ├── routes/
│       │   └── invoice.js    # POST /api/invoice/pdf
│       ├── middleware/
│       │   └── validate.js   # Request validation
│       └── services/
│           ├── pdfService.js     # Puppeteer PDF generation
│           └── templateService.js # Invoice HTML template
└── client/
    ├── package.json
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── styles/
        │   ├── global.css
        │   └── App.module.css
        ├── components/
        │   ├── Header.jsx / .module.css
        │   ├── InvoiceForm.jsx / .module.css
        │   ├── InvoicePreview.jsx / .module.css
        │   ├── LineItems.jsx / .module.css
        │   ├── SectionTitle.jsx / .module.css
        │   └── Field.jsx / .module.css
        └── utils/
            ├── defaults.js   # Default invoice data & constants
            └── api.js        # API calls, formatters, calcTotals
```

---

## API

### `POST /api/invoice/pdf`

Accepts a JSON invoice payload, returns a PDF binary.

**Request body shape:**
```json
{
  "business": {
    "name": "Apex Creative Studio",
    "tagline": "Design Agency",
    "email": "hello@example.com",
    "phone": "+1 (415) 000-0000",
    "address": "123 Main St, San Francisco, CA"
  },
  "client": {
    "name": "Jordan Blake",
    "company": "Nexus Technologies",
    "email": "jordan@example.com",
    "phone": "+1 (312) 555-0190",
    "address": "456 Client Ave, Chicago, IL"
  },
  "invoiceNumber": "INV-2026-001",
  "issueDate": "2026-05-16",
  "dueDate": "2026-06-15",
  "status": "pending",
  "currency": "$",
  "items": [
    {
      "name": "Brand Identity Design",
      "description": "Logo, color palette, typography",
      "quantity": 1,
      "unitPrice": 2400
    }
  ],
  "taxRate": 10,
  "discount": 0,
  "advancePaid": 500,
  "notes": "Payment due within 30 days."
}
```

**Response:** `application/pdf` binary

---

## Customization

- **Colors / Branding** — edit CSS variables in `client/src/styles/global.css` and `server/src/services/templateService.js`
- **Currencies** — add entries to `CURRENCIES` array in `client/src/utils/defaults.js`
- **PDF paper size** — change `format` in `server/src/services/pdfService.js` (`A4`, `Letter`, etc.)
- **Logo image** — add an `<img>` to the header in `templateService.js` and `InvoicePreview.jsx`

---

## License

MIT
