"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useWallet } from "../hooks/useWallet";
import WalletConnect from "../components/WalletConnect";
import PaymentDetails from "../components/PaymentDetails";
import PaymentButton from "../components/PaymentButton";

function PaymentPage() {
  const searchParams = useSearchParams();
  const merchantAddress = searchParams.get("merchant_address") || "";
  const amount = searchParams.get("amount") || "0";
  const invoice = searchParams.get("invoice") || "";
  const date = searchParams.get("date") || new Date().toISOString().split("T")[0];
  const redirect = searchParams.get("redirect") || "";
  const invoiceId = searchParams.get("invoice_id") || "0";

  const { address, signer } = useWallet();
  const [txHash, setTxHash] = useState("");
  const [error, setError] = useState("");

  const handleSuccess = (hash: string) => {
    setTxHash(hash);
    if (redirect) {
      setTimeout(() => {
        window.location.href = `${redirect}?status=paid&tx=${hash}`;
      }, 3000);
    }
  };

  if (!merchantAddress || !amount) {
    return (
      <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-4xl mb-4">⚠️</p>
          <h1 className="text-2xl font-bold mb-2">Invalid Payment Link</h1>
          <p className="text-gray-400">Missing merchant_address or amount parameters.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <header className="border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <h1 className="text-xl font-bold">
          <span className="text-green-400">💳</span> Payment Gateway
        </h1>
        <WalletConnect />
      </header>

      <main className="max-w-lg mx-auto px-4 py-12 space-y-6">
        <PaymentDetails
          merchantAddress={merchantAddress}
          amount={amount}
          invoice={invoice}
          date={date}
        />

        {!address ? (
          <div className="rounded-xl bg-gray-800/50 border border-gray-700 p-8 text-center">
            <p className="text-gray-400 mb-4">Connect your wallet to pay</p>
            <WalletConnect />
          </div>
        ) : txHash ? (
          <div className="rounded-xl bg-green-900/30 border border-green-700 p-6 text-center space-y-2">
            <p className="text-2xl">✅</p>
            <p className="text-green-300 font-semibold">Payment Successful!</p>
            <p className="text-xs text-gray-400 font-mono break-all">{txHash}</p>
            {redirect && (
              <p className="text-sm text-gray-400">Redirecting back to store...</p>
            )}
          </div>
        ) : (
          <>
            {signer && (
              <PaymentButton
                signer={signer}
                amount={amount}
                invoiceId={invoiceId}
                onSuccess={handleSuccess}
                onError={setError}
              />
            )}
            {error && (
              <div className="rounded-xl bg-red-900/30 border border-red-700 p-4">
                <p className="text-sm text-red-300">{error}</p>
                <a
                  href="http://localhost:6001"
                  className="text-xs text-blue-400 underline mt-2 inline-block"
                >
                  Need tokens? Buy EURT here →
                </a>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-950" />}>
      <PaymentPage />
    </Suspense>
  );
}
