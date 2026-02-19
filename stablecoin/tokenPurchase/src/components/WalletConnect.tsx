"use client";

import { useWallet } from "../hooks/useWallet";

export default function WalletConnect() {
  const { address, isConnecting, error, connect } = useWallet();

  if (address) {
    return (
      <div className="flex items-center gap-2 rounded-lg bg-green-900/30 border border-green-700 px-4 py-2 text-sm">
        <span className="h-2 w-2 rounded-full bg-green-400" />
        <span className="font-mono text-green-300">
          {address.slice(0, 6)}...{address.slice(-4)}
        </span>
      </div>
    );
  }

  return (
    <div>
      <button
        onClick={connect}
        disabled={isConnecting}
        className="rounded-lg bg-orange-600 hover:bg-orange-500 disabled:opacity-50 px-6 py-2 font-semibold text-white transition"
      >
        {isConnecting ? "Connecting..." : "Connect MetaMask"}
      </button>
      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
    </div>
  );
}
