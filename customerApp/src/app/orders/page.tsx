"use client";

import { formatUnits } from "ethers";
import { useWallet } from "../../hooks/useWallet";
import { useContract } from "../../hooks/useContract";
import { useInvoices } from "../../hooks/useInvoices";
import Link from "next/link";

export default function OrdersPage() {
  const { address, signer, connect, isConnecting } = useWallet();
  const { ecommerce } = useContract(signer);
  const { invoices, loading } = useInvoices(ecommerce, address);

  if (!address) {
    return (
      <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold">My Orders</h1>
          <p className="text-gray-400">Connect your wallet to view your orders</p>
          <button onClick={connect} disabled={isConnecting} className="rounded-lg bg-orange-600 hover:bg-orange-500 px-8 py-3 font-semibold">
            {isConnecting ? "Connecting..." : "Connect Wallet"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <header className="border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <h1 className="text-xl font-bold">📋 My Orders</h1>
        <div className="flex items-center gap-4">
          <Link href="/" className="rounded-lg bg-gray-800 hover:bg-gray-700 px-4 py-2 text-sm font-medium">
            ← Back to Store
          </Link>
          <Link href="/cart" className="rounded-lg bg-gray-800 hover:bg-gray-700 px-4 py-2 text-sm font-medium">
            Cart
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        <h2 className="text-lg font-semibold mb-4">Order History ({invoices.length})</h2>

        {loading && <p className="text-gray-500">Loading orders...</p>}

        {invoices.length === 0 && !loading && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No orders yet</p>
            <Link href="/" className="text-blue-400 hover:underline mt-2 inline-block">
              Start shopping →
            </Link>
          </div>
        )}

        <div className="space-y-3">
          {[...invoices].reverse().map((inv) => (
            <div
              key={inv.invoiceId.toString()}
              className="rounded-lg bg-gray-800 border border-gray-700 p-4 flex justify-between items-center"
            >
              <div>
                <p className="font-semibold">Invoice #{inv.invoiceId.toString()}</p>
                <p className="text-xs text-gray-400">Company ID: {inv.companyId.toString()}</p>
                <p className="text-xs text-gray-500">
                  {new Date(Number(inv.timestamp) * 1000).toLocaleString()}
                </p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold">{formatUnits(inv.totalAmount, 6)} EUR</p>
                <span
                  className={`text-xs px-3 py-1 rounded-full ${
                    inv.isPaid
                      ? "bg-green-900 text-green-300"
                      : "bg-yellow-900 text-yellow-300"
                  }`}
                >
                  {inv.isPaid ? "✓ Paid" : "⏳ Pending"}
                </span>
                {!inv.isPaid && (
                  <div className="mt-2">
                    <a
                      href={`http://localhost:6002?invoice_id=${inv.invoiceId.toString()}&amount=${formatUnits(inv.totalAmount, 6)}&invoice=Invoice%20%23${inv.invoiceId.toString()}&date=${new Date(Number(inv.timestamp) * 1000).toISOString().split("T")[0]}&redirect=http://localhost:6004/orders`}
                      className="text-xs text-blue-400 hover:underline"
                    >
                      Pay now →
                    </a>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
