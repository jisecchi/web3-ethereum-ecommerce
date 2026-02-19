"use client";

import { useState, useEffect, useCallback } from "react";
import { Contract, parseUnits } from "ethers";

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

export function useProducts(ecommerce: Contract | null, companyId?: bigint) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchProducts = useCallback(async () => {
    if (!ecommerce) return;
    setLoading(true);
    try {
      const list = companyId
        ? await ecommerce.getProductsByCompany(companyId)
        : await ecommerce.getAllProducts();
      setProducts(list);
    } catch (err) {
      console.error("fetchProducts:", err);
    } finally {
      setLoading(false);
    }
  }, [ecommerce, companyId]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const addProduct = useCallback(
    async (
      cId: bigint,
      name: string,
      description: string,
      priceEur: string,
      stock: number,
      ipfsHash: string
    ) => {
      if (!ecommerce) throw new Error("Not connected");
      const priceWei = parseUnits(priceEur, 6);
      const tx = await ecommerce.addProduct(cId, name, description, priceWei, stock, ipfsHash);
      await tx.wait();
      await fetchProducts();
    },
    [ecommerce, fetchProducts]
  );

  const updateProduct = useCallback(
    async (cId: bigint, productId: bigint, priceEur: string, stock: number) => {
      if (!ecommerce) throw new Error("Not connected");
      const priceWei = parseUnits(priceEur, 6);
      const tx = await ecommerce.updateProduct(cId, productId, priceWei, stock);
      await tx.wait();
      await fetchProducts();
    },
    [ecommerce, fetchProducts]
  );

  return { products, loading, fetchProducts, addProduct, updateProduct };
}
