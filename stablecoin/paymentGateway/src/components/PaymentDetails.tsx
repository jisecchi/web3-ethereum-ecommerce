"use client";

interface PaymentDetailsProps {
  merchantAddress: string;
  amount: string;
  invoice: string;
  date: string;
}

export default function PaymentDetails({
  merchantAddress,
  amount,
  invoice,
  date,
}: PaymentDetailsProps) {
  return (
    <div className="rounded-xl bg-gray-800 border border-gray-700 p-6 space-y-4">
      <h2 className="text-lg font-semibold text-white">Payment Details</h2>
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-400">Invoice</span>
          <span className="text-white font-mono">{invoice}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-400">Date</span>
          <span className="text-white">{date}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-400">Merchant</span>
          <span className="text-white font-mono text-xs">
            {merchantAddress.slice(0, 10)}...{merchantAddress.slice(-8)}
          </span>
        </div>
        <hr className="border-gray-700" />
        <div className="flex justify-between items-center pt-2">
          <span className="text-gray-400 text-lg">Total</span>
          <span className="text-2xl font-bold text-white">{amount} EURT</span>
        </div>
      </div>
    </div>
  );
}
