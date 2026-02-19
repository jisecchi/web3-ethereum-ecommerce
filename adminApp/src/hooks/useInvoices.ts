"use client";

import { useState, useEffect, useCallback } from "react";
import { Contract } from "ethers";

interface InvoiceInfo {
  invoiceId: bigint;
  companyId: bigint;
  customerAddress: string;
  totalAmount: bigint;
  timestamp: bigint;
  isPaid: boolean;
}

export function useInvoices(ecommerce: Contract | null, companyId?: bigint) {
  const [invoices, setInvoices] = useState<InvoiceInfo[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchInvoices = useCallback(async () => {
    if (!ecommerce || !companyId) return;
    setLoading(true);
    try {
      const list = await ecommerce.getCompanyInvoices(companyId);
      setInvoices(list);
    } catch (err) {
      console.error("fetchInvoices:", err);
    } finally {
      setLoading(false);
    }
  }, [ecommerce, companyId]);

  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  return { invoices, loading, fetchInvoices };
}
