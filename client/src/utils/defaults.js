import { v4 as uuid } from 'uuid';

export const CURRENCIES = [
  { symbol: '$',  label: 'USD – US Dollar' },
  { symbol: '€',  label: 'EUR – Euro' },
  { symbol: '£',  label: 'GBP – British Pound' },
  { symbol: '৳',  label: 'BDT – Bangladeshi Taka' },
  { symbol: '¥',  label: 'JPY – Japanese Yen' },
  { symbol: '₹',  label: 'INR – Indian Rupee' },
  { symbol: 'A$', label: 'AUD – Australian Dollar' },
  { symbol: 'C$', label: 'CAD – Canadian Dollar' },
  { symbol: 'CHF',label: 'CHF – Swiss Franc' },
  { symbol: 'AED',label: 'AED – UAE Dirham' },
];

export const STATUSES = [
  { value: 'pending', label: 'Pending' },
  { value: 'paid', label: 'Paid' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'cod', label: 'Cash on Delivery' },
];

export function makeItem(overrides = {}) {
  return {
    id: uuid(),
    name: '',
    description: '',
    quantity: 1,
    unitPrice: 0,
    ...overrides,
  };
}

const today = new Date().toISOString().split('T')[0];
const due30 = new Date(Date.now() + 30 * 86_400_000).toISOString().split('T')[0];

export const DEFAULT_INVOICE = {
  business: {
    name: 'Apex Creative Studio',
    tagline: 'Design & Branding Agency',
    email: 'hello@apexcreative.io',
    phone: '+1 (415) 000-0000',
    address: '123 Market Street, San Francisco, CA 94105',
  },
  client: {
    name: 'Jordan Blake',
    company: 'Nexus Technologies Ltd.',
    email: 'jordan@nexustech.com',
    phone: '+1 (312) 555-0190',
    address: '456 Innovation Blvd, Chicago, IL 60601',
  },
  invoiceNumber: 'INV-2026-001',
  issueDate: today,
  dueDate: due30,
  status: 'pending',
  currency: '$',
  items: [
    makeItem({ name: 'Brand Identity Design', description: 'product-description', quantity: 1, unitPrice: 2400 }),
  ],
  taxRate: 0,
  discount: 0,
  advancePaid: 0,
  notes: 'Payment due within 30 days. Bank transfer to Apex Creative Studio.\nAccount: 00-0000-0000 | Routing: 000000000\nThank you for your business!',
};
