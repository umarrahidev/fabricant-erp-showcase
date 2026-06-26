// server/src/utils/id.util.js

// ORD-001, ORD-002...
export const generateOrderNumber = (last) => {
  if (!last) return 'ORD-001';
  const next = parseInt(last.split('-')[1], 10) + 1;
  return `ORD-${next.toString().padStart(3, '0')}`;
};

// INV-001, INV-002...
export const generateInvoiceNumber = (last) => {
  if (!last) return 'INV-001';
  const next = parseInt(last.split('-')[1], 10) + 1;
  return `INV-${next.toString().padStart(3, '0')}`;
};

// PO-001, PO-002... (Purchase Order)
export const generatePurchaseOrderNumber = (last) => {
  if (!last) return 'PO-001';
  const next = parseInt(last.split('-')[1], 10) + 1;
  return `PO-${next.toString().padStart(3, '0')}`;
};