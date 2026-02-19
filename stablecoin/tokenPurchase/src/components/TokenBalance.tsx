"use client";

interface TokenBalanceProps {
  balance: string;
}

export default function TokenBalance({ balance }: TokenBalanceProps) {
  return (
    <div className="rounded-xl bg-gray-800 border border-gray-700 p-6 text-center">
      <p className="text-sm text-gray-400 mb-1">Your EURT Balance</p>
      <p className="text-3xl font-bold text-white">
        {parseFloat(balance).toLocaleString("en-US", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}
        <span className="ml-2 text-lg text-gray-400">EURT</span>
      </p>
    </div>
  );
}
