"use client";

import { useWallet } from "../hooks/useWallet";
import { useContract } from "../hooks/useContract";
import { useCompany } from "../hooks/useCompany";
import { useProducts } from "../hooks/useProducts";
import { useInvoices } from "../hooks/useInvoices";
import { useState } from "react";
import { formatUnits } from "ethers";

export default function Home() {
  const { address, signer, connect, isConnecting } = useWallet();
  const { ecommerce } = useContract(signer);
  const { companies, myCompany, registerCompany } = useCompany(ecommerce, address);
  const { products, addProduct, updateProduct } = useProducts(ecommerce, myCompany?.companyId);
  const { invoices } = useInvoices(ecommerce, myCompany?.companyId);

  const [tab, setTab] = useState<"products" | "invoices" | "companies">("products");

  // Registration form state
  const [regName, setRegName] = useState("");
  const [regTax, setRegTax] = useState("");

  // Product form state
  const [pName, setPName] = useState("");
  const [pDesc, setPDesc] = useState("");
  const [pPrice, setPPrice] = useState("");
  const [pStock, setPStock] = useState("");
  const [pIpfs, setPIpfs] = useState("");

  const [txLoading, setTxLoading] = useState(false);
  const [msg, setMsg] = useState("");

  if (!address) {
    return (
      <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-bold">Admin Panel</h1>
          <p className="text-gray-400">Connect your wallet to manage your store</p>
          <button
            onClick={connect}
            disabled={isConnecting}
            className="rounded-lg bg-orange-600 hover:bg-orange-500 px-8 py-3 font-semibold"
          >
            {isConnecting ? "Connecting..." : "Connect MetaMask"}
          </button>
        </div>
      </div>
    );
  }

  // If no company registered yet
  if (!myCompany) {
    return (
      <div className="min-h-screen bg-gray-950 text-white">
        <header className="border-b border-gray-800 px-6 py-4">
          <h1 className="text-xl font-bold">Admin Panel</h1>
        </header>
        <main className="max-w-md mx-auto py-12 px-4">
          <div className="rounded-xl bg-gray-800 border border-gray-700 p-6 space-y-4">
            <h2 className="text-lg font-semibold">Register Your Company</h2>
            <input
              value={regName}
              onChange={(e) => setRegName(e.target.value)}
              placeholder="Company Name"
              className="w-full rounded-lg bg-gray-900 border border-gray-600 px-4 py-3 text-white"
            />
            <input
              value={regTax}
              onChange={(e) => setRegTax(e.target.value)}
              placeholder="Tax ID"
              className="w-full rounded-lg bg-gray-900 border border-gray-600 px-4 py-3 text-white"
            />
            <button
              onClick={async () => {
                setTxLoading(true);
                try {
                  await registerCompany(regName, regTax);
                  setMsg("Company registered!");
                } catch (e: unknown) {
                  setMsg(e instanceof Error ? e.message : "Error");
                }
                setTxLoading(false);
              }}
              disabled={txLoading || !regName}
              className="w-full rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 py-3 font-semibold"
            >
              {txLoading ? "Registering..." : "Register Company"}
            </button>
            {msg && <p className="text-sm text-green-400">{msg}</p>}
          </div>

          {companies.length > 0 && (
            <div className="mt-8">
              <h3 className="text-sm text-gray-400 mb-2">Existing Companies</h3>
              {companies.map((c) => (
                <div key={c.companyId.toString()} className="rounded-lg bg-gray-800 border border-gray-700 p-3 mb-2 text-sm">
                  <p className="font-semibold">{c.name}</p>
                  <p className="text-gray-400 font-mono text-xs">{c.companyAddress}</p>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <header className="border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">Admin — {myCompany.name}</h1>
          <p className="text-xs text-gray-500 font-mono">{address}</p>
        </div>
        <div className="flex gap-2">
          {(["products", "invoices", "companies"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-lg text-sm font-medium ${
                tab === t ? "bg-blue-600" : "bg-gray-800 hover:bg-gray-700"
              }`}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* ── Products Tab ── */}
        {tab === "products" && (
          <div className="space-y-6">
            <div className="rounded-xl bg-gray-800 border border-gray-700 p-6 space-y-4">
              <h2 className="text-lg font-semibold">Add Product</h2>
              <div className="grid grid-cols-2 gap-3">
                <input value={pName} onChange={(e) => setPName(e.target.value)} placeholder="Name" className="rounded-lg bg-gray-900 border border-gray-600 px-3 py-2 text-white" />
                <input value={pPrice} onChange={(e) => setPPrice(e.target.value)} placeholder="Price (EUR)" type="number" className="rounded-lg bg-gray-900 border border-gray-600 px-3 py-2 text-white" />
                <input value={pDesc} onChange={(e) => setPDesc(e.target.value)} placeholder="Description" className="rounded-lg bg-gray-900 border border-gray-600 px-3 py-2 text-white col-span-2" />
                <input value={pStock} onChange={(e) => setPStock(e.target.value)} placeholder="Stock" type="number" className="rounded-lg bg-gray-900 border border-gray-600 px-3 py-2 text-white" />
                <input value={pIpfs} onChange={(e) => setPIpfs(e.target.value)} placeholder="IPFS Hash (optional)" className="rounded-lg bg-gray-900 border border-gray-600 px-3 py-2 text-white" />
              </div>
              <button
                onClick={async () => {
                  setTxLoading(true);
                  try {
                    await addProduct(myCompany.companyId, pName, pDesc, pPrice, parseInt(pStock), pIpfs);
                    setPName(""); setPDesc(""); setPPrice(""); setPStock(""); setPIpfs("");
                    setMsg("Product added!");
                  } catch (e: unknown) {
                    setMsg(e instanceof Error ? e.message : "Error");
                  }
                  setTxLoading(false);
                }}
                disabled={txLoading || !pName || !pPrice || !pStock}
                className="rounded-lg bg-green-600 hover:bg-green-500 disabled:opacity-50 px-6 py-2 font-semibold"
              >
                {txLoading ? "Adding..." : "Add Product"}
              </button>
              {msg && <p className="text-xs text-green-400">{msg}</p>}
            </div>

            <div className="space-y-3">
              <h2 className="text-lg font-semibold">Products ({products.length})</h2>
              {products.map((p) => (
                <div key={p.productId.toString()} className="rounded-lg bg-gray-800 border border-gray-700 p-4 flex justify-between items-center">
                  <div>
                    <p className="font-semibold">{p.name}</p>
                    <p className="text-sm text-gray-400">{p.description}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">{formatUnits(p.price, 6)} EUR</p>
                    <p className="text-sm text-gray-400">Stock: {p.stock.toString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Invoices Tab ── */}
        {tab === "invoices" && (
          <div className="space-y-3">
            <h2 className="text-lg font-semibold">Invoices ({invoices.length})</h2>
            {invoices.map((inv) => (
              <div key={inv.invoiceId.toString()} className="rounded-lg bg-gray-800 border border-gray-700 p-4 flex justify-between items-center">
                <div>
                  <p className="font-mono text-sm">Invoice #{inv.invoiceId.toString()}</p>
                  <p className="text-xs text-gray-400">Customer: {inv.customerAddress.slice(0, 10)}...</p>
                  <p className="text-xs text-gray-500">{new Date(Number(inv.timestamp) * 1000).toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold">{formatUnits(inv.totalAmount, 6)} EUR</p>
                  <span className={`text-xs px-2 py-1 rounded-full ${inv.isPaid ? "bg-green-900 text-green-300" : "bg-yellow-900 text-yellow-300"}`}>
                    {inv.isPaid ? "Paid" : "Pending"}
                  </span>
                </div>
              </div>
            ))}
            {invoices.length === 0 && <p className="text-gray-500">No invoices yet.</p>}
          </div>
        )}

        {/* ── Companies Tab ── */}
        {tab === "companies" && (
          <div className="space-y-3">
            <h2 className="text-lg font-semibold">All Companies ({companies.length})</h2>
            {companies.map((c) => (
              <div key={c.companyId.toString()} className="rounded-lg bg-gray-800 border border-gray-700 p-4">
                <p className="font-semibold">{c.name}</p>
                <p className="text-sm text-gray-400">Tax: {c.taxId}</p>
                <p className="font-mono text-xs text-gray-500">{c.companyAddress}</p>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
