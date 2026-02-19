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

export function useInvoices(ecommerce: Contract | null, address: string) {
  const [invoices, setInvoices] = useState<InvoiceInfo[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchInvoices = useCallback(async () => {
    if (!ecommerce || !address) return;
    setLoading(true);
    try {
      const list = await ecommerce.getCustomerInvoices(address);
      setInvoices(list);
    } catch (err) {
      console.error("fetchInvoices:", err);
    } finally {
      setLoading(false);
    }
  }, [ecommerce, address]);

  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  const createInvoice = useCallback(
    async (companyId: bigint) => {
      if (!ecommerce) throw new Error("Not connected");
      const tx = await ecommerce.createInvoice(companyId);
      const receipt = await tx.wait();
      await fetchInvoices();
      // Extract invoiceId from event
      const log = receipt.logs.find(
        (l: { fragment?: { name: string } }) => l.fragment?.name === "InvoiceCreated"
      );
      return log ? log.args[0] as bigint : 0n;
    },
    [ecommerce, fetchInvoices]
  );

  return { invoices, loading, fetchInvoices, createInvoice };
}
