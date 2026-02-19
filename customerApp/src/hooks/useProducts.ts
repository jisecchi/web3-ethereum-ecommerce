"use client";

import { useState, useEffect, useCallback } from "react";
import { Contract } from "ethers";

interface Product {
  productId: bigint;
  companyId: bigint;
  name: string;
  description: string;
  price: bigint;
  stock: bigint;
  ipfsImageHash: string;
  isActive: boolean;
}

interface Company {
  companyId: bigint;
  name: string;
  companyAddress: string;
  taxId: string;
  isActive: boolean;
}

export function useProducts(ecommerce: Contract | null) {
  const [products, setProducts] = useState<Product[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchProducts = useCallback(async () => {
    if (!ecommerce) return;
    setLoading(true);
    try {
      const [prods, comps] = await Promise.all([
        ecommerce.getAllProducts(),
        ecommerce.getAllCompanies(),
      ]);
      setProducts(prods.filter((p: Product) => p.isActive && p.stock > 0n));
      setCompanies(comps.filter((c: Company) => c.isActive));
    } catch (err) {
      console.error("fetchProducts:", err);
    } finally {
      setLoading(false);
    }
  }, [ecommerce]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return { products, companies, loading, fetchProducts };
}
