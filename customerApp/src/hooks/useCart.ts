"use client";

import { useState, useEffect, useCallback } from "react";
import { Contract } from "ethers";

interface CartItem {
  productId: bigint;
  quantity: bigint;
}

export function useCart(ecommerce: Contract | null, address: string) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!ecommerce || !address) return;
    setLoading(true);
    try {
      const items = await ecommerce.getCart(address);
      setCart(items);
    } catch (err) {
      console.error("fetchCart:", err);
    } finally {
      setLoading(false);
    }
  }, [ecommerce, address]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = useCallback(
    async (productId: bigint, quantity: number) => {
      if (!ecommerce) throw new Error("Not connected");
      const tx = await ecommerce.addToCart(productId, quantity);
      await tx.wait();
      await fetchCart();
    },
    [ecommerce, fetchCart]
  );

  const removeFromCart = useCallback(
    async (productId: bigint) => {
      if (!ecommerce) throw new Error("Not connected");
      const tx = await ecommerce.removeFromCart(productId);
      await tx.wait();
      await fetchCart();
    },
    [ecommerce, fetchCart]
  );

  const clearCart = useCallback(async () => {
    if (!ecommerce) throw new Error("Not connected");
    const tx = await ecommerce.clearCart();
    await tx.wait();
    setCart([]);
  }, [ecommerce]);

  return { cart, loading, fetchCart, addToCart, removeFromCart, clearCart };
}
