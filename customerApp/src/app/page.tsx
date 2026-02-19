"use client";

import { useState } from "react";
import { formatUnits } from "ethers";
import { useWallet } from "../hooks/useWallet";
import { useContract } from "../hooks/useContract";
import { useProducts } from "../hooks/useProducts";
import { useCart } from "../hooks/useCart";
import Link from "next/link";

export default function Home() {
  const { address, signer, connect, isConnecting } = useWallet();
  const { ecommerce } = useContract(signer);
  const { products, companies, loading } = useProducts(ecommerce);
  const { addToCart, cart } = useCart(ecommerce, address);

  const [filterCompany, setFilterCompany] = useState<string>("all");
  const [txLoading, setTxLoading] = useState<bigint | null>(null);
  const [msg, setMsg] = useState("");

  const filteredProducts =
    filterCompany === "all"
      ? products
      : products.filter((p) => p.companyId.toString() === filterCompany);

  const cartCount = cart.reduce((sum, item) => sum + Number(item.quantity), 0);

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <header className="border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <h1 className="text-xl font-bold">🛒 E-Commerce Store</h1>
        <div className="flex items-center gap-4">
          {address && (
            <>
              <Link href="/cart" className="relative rounded-lg bg-gray-800 hover:bg-gray-700 px-4 py-2 text-sm font-medium">
                Cart
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-orange-500 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">
                    {cartCount}
                  </span>
                )}
              </Link>
              <Link href="/orders" className="rounded-lg bg-gray-800 hover:bg-gray-700 px-4 py-2 text-sm font-medium">
                My Orders
              </Link>
              <span className="text-xs text-gray-500 font-mono">{address.slice(0, 8)}...</span>
            </>
          )}
          {!address && (
            <button
              onClick={connect}
              disabled={isConnecting}
              className="rounded-lg bg-orange-600 hover:bg-orange-500 px-6 py-2 text-sm font-semibold"
            >
              {isConnecting ? "Connecting..." : "Connect Wallet"}
            </button>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Filter */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Products</h2>
          <select
            value={filterCompany}
            onChange={(e) => setFilterCompany(e.target.value)}
            className="rounded-lg bg-gray-800 border border-gray-700 px-4 py-2 text-sm text-white"
          >
            <option value="all">All Companies</option>
            {companies.map((c) => (
              <option key={c.companyId.toString()} value={c.companyId.toString()}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {msg && <p className="text-sm text-green-400 mb-4">{msg}</p>}

        {loading && <p className="text-gray-500">Loading products...</p>}

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => {
            const company = companies.find((c) => c.companyId === product.companyId);
            return (
              <div
                key={product.productId.toString()}
                className="rounded-xl bg-gray-800 border border-gray-700 overflow-hidden flex flex-col"
              >
                {/* Image placeholder */}
                <div className="h-40 bg-gray-700 flex items-center justify-center text-4xl">
                  📦
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <h3 className="font-semibold text-lg">{product.name}</h3>
                  <p className="text-sm text-gray-400 mt-1 flex-1">{product.description}</p>
                  {company && (
                    <p className="text-xs text-gray-500 mt-2">by {company.name}</p>
                  )}
                  <div className="flex items-center justify-between mt-4">
                    <div>
                      <p className="text-lg font-bold text-orange-400">
                        {formatUnits(product.price, 6)} EUR
                      </p>
                      <p className="text-xs text-gray-500">
                        Stock: {product.stock.toString()}
                      </p>
                    </div>
                    <button
                      onClick={async () => {
                        if (!address) {
                          connect();
                          return;
                        }
                        setTxLoading(product.productId);
                        setMsg("");
                        try {
                          await addToCart(product.productId, 1);
                          setMsg(`Added "${product.name}" to cart!`);
                        } catch (e: unknown) {
                          setMsg(e instanceof Error ? e.message : "Error adding to cart");
                        }
                        setTxLoading(null);
                      }}
                      disabled={txLoading === product.productId}
                      className="rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 px-4 py-2 text-sm font-semibold"
                    >
                      {txLoading === product.productId ? "Adding..." : "Add to Cart"}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {!loading && filteredProducts.length === 0 && (
          <p className="text-center text-gray-500 mt-12">No products available yet.</p>
        )}
      </main>
    </div>
  );
}
