// Shared TypeScript types for the e-commerce DApp

export interface Company {
  companyId: bigint;
  name: string;
  companyAddress: string;
  taxId: string;
  isActive: boolean;
}

export interface Product {
  productId: bigint;
  companyId: bigint;
  name: string;
  description: string;
  price: bigint;
  stock: bigint;
  ipfsImageHash: string;
  isActive: boolean;
}

export interface CartItem {
  productId: bigint;
  quantity: bigint;
}

export interface InvoiceInfo {
  invoiceId: bigint;
  companyId: bigint;
  customerAddress: string;
  totalAmount: bigint;
  timestamp: bigint;
  isPaid: boolean;
}

export interface InvoiceItem {
  productId: bigint;
  quantity: bigint;
  unitPrice: bigint;
}

export interface Customer {
  customerAddress: string;
  totalOrders: bigint;
  exists: boolean;
}
