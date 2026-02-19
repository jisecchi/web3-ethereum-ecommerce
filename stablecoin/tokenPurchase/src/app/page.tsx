"use client";

import { useWallet } from "../hooks/useWallet";
import { useEuroToken } from "../hooks/useEuroToken";
import WalletConnect from "../components/WalletConnect";
import TokenBalance from "../components/TokenBalance";
import PurchaseForm from "../components/PurchaseForm";

export default function Home() {
  const { address, signer } = useWallet();
  const { balance, fetchBalance } = useEuroToken(signer);

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <header className="border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <h1 className="text-xl font-bold">
          <span className="text-blue-400">€</span> EuroToken Purchase
        </h1>
        <WalletConnect />
      </header>

      <main className="max-w-lg mx-auto px-4 py-12 space-y-6">
        {!address ? (
          <div className="rounded-xl bg-gray-800/50 border border-gray-700 p-12 text-center">
            <p className="text-4xl mb-4">🦊</p>
            <h2 className="text-xl font-semibold mb-2">Connect Your Wallet</h2>
            <p className="text-gray-400 mb-6">
              Connect MetaMask to buy EuroTokens with your credit card.
            </p>
            <WalletConnect />
          </div>
        ) : (
          <>
            <TokenBalance balance={balance} />
            <PurchaseForm walletAddress={address} onSuccess={fetchBalance} />
          </>
        )}
      </main>
    </div>
  );
}
