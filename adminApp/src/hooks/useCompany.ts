"use client";

import { useState, useEffect, useCallback } from "react";
import { Contract } from "ethers";

interface Company {
  companyId: bigint;
  name: string;
  companyAddress: string;
  taxId: string;
  isActive: boolean;
}

export function useCompany(ecommerce: Contract | null, address: string) {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [myCompany, setMyCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchCompanies = useCallback(async () => {
    if (!ecommerce) return;
    setLoading(true);
    try {
      const all = await ecommerce.getAllCompanies();
      setCompanies(all);
      const mine = all.find(
        (c: Company) => c.companyAddress.toLowerCase() === address.toLowerCase()
      );
      setMyCompany(mine || null);
    } catch (err) {
      console.error("fetchCompanies:", err);
    } finally {
      setLoading(false);
    }
  }, [ecommerce, address]);

  useEffect(() => {
    fetchCompanies();
  }, [fetchCompanies]);

  const registerCompany = useCallback(
    async (name: string, taxId: string) => {
      if (!ecommerce) throw new Error("Not connected");
      const tx = await ecommerce.registerCompany(name, taxId);
      await tx.wait();
      await fetchCompanies();
    },
    [ecommerce, fetchCompanies]
  );

  return { companies, myCompany, loading, fetchCompanies, registerCompany };
}
