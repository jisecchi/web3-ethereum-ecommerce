"use client";

import { useEffect, useState, useCallback } from "react";
import { formatUnits } from "ethers";
import { useWallet } from "../../hooks/useWallet";
import { useContract } from "../../hooks/useContract";
import { useCart } from "../../hooks/useCart";
import { useInvoices } from "../../hooks/useInvoices";
import Link from "next/link";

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

export default function CartPage() {
  const { address, signer, connect, isConnecting } = useWallet();
  const { ecommerce } = useContract(signer);
  const { cart, removeFromCart, clearCart, addToCart, loading: cartLoading } = useCart(ecommerce, address);
  const { createInvoice } = useInvoices(ecommerce, address);

  const [products, setProducts] = useState<Product[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [txLoading, setTxLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const fetchData = useCallback(async () => {
    if (!ecommerce) return;
    try {
      const [prods, comps] = await Promise.all([
        ecommerce.getAllProducts(),
        ecommerce.getAllCompanies(),
      ]);
      setProducts(prods);
      setCompanies(comps);
    } catch (err) {
      console.error(err);
    }
  }, [ecommerce]);

  useEffect(() => { fetchData(); }, [fetchData]);

  if (!address) {
    return (
      <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold">Shopping Cart</h1>
          <p className="text-gray-400">Connect your wallet to view your cart</p>
          <button onClick={connect} disabled={isConnecting} className="rounded-lg bg-orange-600 hover:bg-orange-500 px-8 py-3 font-semibold">
            {isConnecting ? "Connecting..." : "Connect Wallet"}
          </button>
        </div>
      </div>
    );
  }

  // Enrich cart items with product details
  const enrichedCart = cart.map((item) => {
    const product = products.find((p) => p.productId === item.productId);
    return { ...item, product };
  });

  // Group cart items by company for checkout
  const companiesInCart = [...new Set(enrichedCart.map((i) => i.product?.companyId).filter(Boolean))] as bigint[];

  const total = enrichedCart.reduce((sum, item) => {
    if (!item.product) return sum;
    return sum + item.product.price * item.quantity;
  }, 0n);

  const handleCheckout = async () => {
    if (companiesInCart.length === 0) return;
    setTxLoading(true);
    setMsg("");
    try {
      // Create one invoice per company
      for (const companyId of companiesInCart) {
        const invoiceId = await createInvoice(companyId);

        // Find company address for payment gateway redirect
        const company = companies.find((c) => c.companyId === companyId);
        const companyItems = enrichedCart.filter((i) => i.product?.companyId === companyId);
        const companyTotal = companyItems.reduce((s, i) => s + (i.product?.price || 0n) * i.quantity, 0n);

        if (invoiceId && company) {
          // Clear cart & redirect to payment gateway
          await clearCart();

          const params = new URLSearchParams({
            merchant_address: company.companyAddress,
            amount: formatUnits(companyTotal, 6),
            invoice: `Invoice #${invoiceId.toString()}`,
            date: new Date().toISOString().split("T")[0],
            invoice_id: invoiceId.toString(),
            redirect: `http://localhost:6004/orders`,
          });

          window.location.href = `http://localhost:6002?${params.toString()}`;
          return;
        }
      }
    } catch (e: unknown) {
      setMsg(e instanceof Error ? e.message : "Checkout failed");
    }
    setTxLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <header className="border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <h1 className="text-xl font-bold">🛒 Shopping Cart</h1>
        <div className="flex items-center gap-4">
          <Link href="/" className="rounded-lg bg-gray-800 hover:bg-gray-700 px-4 py-2 text-sm font-medium">
            ← Back to Store
          </Link>
          <Link href="/orders" className="rounded-lg bg-gray-800 hover:bg-gray-700 px-4 py-2 text-sm font-medium">
            My Orders
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        {msg && <p className="text-sm text-red-400 mb-4">{msg}</p>}
        {cartLoading && <p className="text-gray-500">Loading cart...</p>}

        {cart.length === 0 && !cartLoading && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">Your cart is empty</p>
            <Link href="/" className="text-blue-400 hover:underline mt-2 inline-block">
              Browse products →
            </Link>
          </div>
        )}

        {enrichedCart.map((item) => (
          <div
            key={item.productId.toString()}
            className="rounded-lg bg-gray-800 border border-gray-700 p-4 mb-3 flex items-center justify-between"
          >
            <div className="flex-1">
              <p className="font-semibold">{item.product?.name || `Product #${item.productId.toString()}`}</p>
              <p className="text-sm text-gray-400">
                {item.product ? `${formatUnits(item.product.price, 6)} EUR × ${item.quantity.toString()}` : ""}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <p className="font-bold text-orange-400">
                {item.product ? formatUnits(item.product.price * item.quantity, 6) : "—"} EUR
              </p>
              <div className="flex gap-1">
                <button
                  onClick={async () => {
                    try { await addToCart(item.productId, 1); } catch {}
                  }}
                  className="rounded bg-gray-700 hover:bg-gray-600 w-8 h-8 text-sm font-bold"
                >+</button>
                <button
                  onClick={async () => {
                    try { await removeFromCart(item.productId); } catch {}
                  }}
                  className="rounded bg-red-800 hover:bg-red-700 w-8 h-8 text-sm font-bold"
                >✕</button>
              </div>
            </div>
          </div>
        ))}

        {cart.length > 0 && (
          <div className="mt-6 rounded-xl bg-gray-800 border border-gray-700 p-6">
            <div className="flex justify-between items-center mb-4">
              <span className="text-lg font-semibold">Total</span>
              <span className="text-2xl font-bold text-orange-400">{formatUnits(total, 6)} EUR</span>
            </div>
            {companiesInCart.length > 1 && (
              <p className="text-xs text-yellow-400 mb-3">
                Your cart has items from {companiesInCart.length} companies. An invoice will be created for the first company.
              </p>
            )}
            <button
              onClick={handleCheckout}
              disabled={txLoading}
              className="w-full rounded-lg bg-green-600 hover:bg-green-500 disabled:opacity-50 py-3 font-semibold text-lg"
            >
              {txLoading ? "Processing..." : "Checkout & Pay"}
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
