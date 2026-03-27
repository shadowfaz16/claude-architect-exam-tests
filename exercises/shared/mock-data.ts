// Reusable test fixtures for all exercises

export const customers = {
  valid: {
    id: "CUST-001",
    name: "Alice Johnson",
    email: "alice@example.com",
    status: "active",
    tier: "premium",
    created_at: "2024-03-15T10:00:00Z",
  },
  suspended: {
    id: "CUST-002",
    name: "Bob Smith",
    email: "bob@example.com",
    status: "suspended",
    tier: "basic",
    created_at: "2023-11-20T08:30:00Z",
  },
} as const;

export const orders = {
  standard: {
    order_id: "ORD-10001",
    customer_id: "CUST-001",
    status: "delivered",
    items: [
      { name: "Wireless Headphones", sku: "WH-100", price: 79.99, quantity: 1 },
      { name: "USB-C Cable", sku: "UC-200", price: 12.99, quantity: 2 },
    ],
    total: 105.97,
    ordered_at: 1710500000,
    delivered_at: "2024-03-18T14:00:00Z",
    return_eligible: true,
  },
  nonReturnable: {
    order_id: "ORD-10002",
    customer_id: "CUST-001",
    status: "delivered",
    items: [
      { name: "Gift Card", sku: "GC-50", price: 50.0, quantity: 1 },
    ],
    total: 50.0,
    ordered_at: 1709000000,
    delivered_at: "2024-02-28T12:00:00Z",
    return_eligible: false,
  },
  pending: {
    order_id: "ORD-10003",
    customer_id: "CUST-002",
    status: "processing",
    items: [
      { name: "Laptop Stand", sku: "LS-300", price: 149.99, quantity: 1 },
    ],
    total: 149.99,
    ordered_at: 1711000000,
    delivered_at: null,
    return_eligible: false,
  },
} as const;

export const invoiceDocuments = {
  standard: `
INVOICE #INV-2024-0042
Date: March 15, 2024
Due Date: April 15, 2024
Vendor: Acme Supplies Inc.
Address: 123 Business Ave, Suite 400, San Francisco, CA 94102

Bill To:
TechCorp Solutions
456 Innovation Blvd
Austin, TX 78701

Items:
  1. Widget A (SKU: WA-100) - Qty: 50 @ $12.50 ea = $625.00
  2. Widget B (SKU: WB-200) - Qty: 25 @ $24.00 ea = $600.00
  3. Shipping & Handling = $45.00

Subtotal: $1,270.00
Tax (8.25%): $104.78
Total Due: $1,374.78

Payment Terms: Net 30
`,
  incomplete: `
INVOICE
From: Quick Parts LLC
To: Our Customer

Items:
  - Assorted hardware - $350
  - Consulting (approx 3-4 hours) - ~$400

Total: around $750
Notes: Final amount may vary based on actual hours.
`,
  conflicting: `
INVOICE #INV-2024-0099
Date: March 20, 2024

Line Items:
  Product X: 10 units @ $100 = $1,000
  Product Y: 5 units @ $50 = $250
  Discount: -$125

Subtotal: $1,125
Tax: $92.81
Grand Total: $1,200.00

Note: The grand total includes a rounding adjustment.
`,
} as const;

export const researchTopics = {
  broad: "Impact of artificial intelligence on creative industries including music, visual arts, writing, and film production",
  narrow: "Effect of large language models on technical documentation practices in enterprise software companies",
  conflicting: "Economic impact of remote work on urban real estate markets - analyze both positive and negative effects with specific data points",
} as const;

export const codeFiles = {
  simpleComponent: `
import React from 'react';

interface ButtonProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}

export function Button({ label, onClick, disabled = false }: ButtonProps) {
  return (
    <button onClick={onClick} disabled={disabled} className="btn-primary">
      {label}
    </button>
  );
}
`,
  buggyFunction: `
export function calculateDiscount(price: number, discountPercent: number): number {
  // Bug: doesn't handle negative prices or discounts > 100%
  return price * (discountPercent / 100);
}

export function formatCurrency(amount: number): string {
  // Bug: doesn't handle NaN or Infinity
  return "$" + amount.toFixed(2);
}
`,
  legacyModule: `
var utils = {};

utils.parseDate = function(str) {
  var parts = str.split('-');
  return new Date(parts[0], parts[1] - 1, parts[2]);
};

utils.formatName = function(first, last) {
  return last.toUpperCase() + ', ' + first;
};

module.exports = utils;
`,
} as const;
