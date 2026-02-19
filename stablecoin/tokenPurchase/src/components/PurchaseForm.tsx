"use client";

import { useState } from "react";

interface PurchaseFormProps {
  walletAddress: string;
  onSuccess: () => void;
}

export default function PurchaseForm({ walletAddress, onSuccess }: PurchaseFormProps) {
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<"idle" | "paying" | "minting" | "success" | "error">("idle");
  const [error, setError] = useState("");

  const handlePurchase = async () => {
    if (!amount || parseFloat(amount) <= 0) return;
    setLoading(true);
    setStatus("paying");
    setError("");

    try {
      // 1. Create payment intent
      const piRes = await fetch("/api/createPaymentIntent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: parseFloat(amount),
          walletAddress,
        }),
      });
      const piData = await piRes.json();
      if (!piRes.ok) throw new Error(piData.error || "Failed to create payment");

      // 2. In a real implementation, here you would use Stripe Elements
      //    to collect card details and confirm the payment.
      //    For demo purposes, we simulate a successful payment.
      setStatus("minting");

      // 3. Request mint (in prod this would be triggered by Stripe webhook)
      const mintRes = await fetch("/api/mintTokens", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          walletAddress,
          amount: parseFloat(amount),
          paymentIntentId: piData.clientSecret ? "demo_pi" : piData.paymentIntentId,
        }),
      });
      const mintData = await mintRes.json();
      if (!mintRes.ok) throw new Error(mintData.error || "Failed to mint tokens");

      setStatus("success");
      onSuccess();
    } catch (err: unknown) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl bg-gray-800 border border-gray-700 p-6">
      <h2 className="text-xl font-semibold text-white mb-4">Buy EuroTokens</h2>

      <div className="space-y-4">
        <div>
          <label className="block text-sm text-gray-400 mb-1">Amount (EUR)</label>
          <input
            type="number"
            min="1"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="100.00"
            className="w-full rounded-lg bg-gray-900 border border-gray-600 px-4 py-3 text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
          />
          <p className="text-xs text-gray-500 mt-1">
            You will receive {amount || "0"} EURT (1 EUR = 1 EURT)
          </p>
        </div>

        <button
          onClick={handlePurchase}
          disabled={loading || !amount || parseFloat(amount) <= 0}
          className="w-full rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed px-6 py-3 font-semibold text-white transition"
        >
          {status === "paying" && "Processing Payment..."}
          {status === "minting" && "Minting Tokens..."}
          {status === "success" && "✓ Purchase Complete!"}
          {(status === "idle" || status === "error") && `Buy ${amount || "0"} EURT`}
        </button>

        {status === "success" && (
          <p className="text-sm text-green-400 text-center">
            Tokens have been minted to your wallet!
          </p>
        )}
        {error && <p className="text-sm text-red-400 text-center">{error}</p>}
      </div>
    </div>
  );
}
