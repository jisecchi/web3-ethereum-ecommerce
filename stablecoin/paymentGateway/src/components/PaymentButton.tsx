"use client";

import { useState } from "react";
import { Contract, JsonRpcSigner, parseUnits, formatUnits } from "ethers";
import EuroTokenABI from "../abis/EuroToken.json";
import EcommerceABI from "../abis/Ecommerce.json";

const EUROTOKEN_ADDRESS = process.env.NEXT_PUBLIC_EUROTOKEN_CONTRACT_ADDRESS || "";
const ECOMMERCE_ADDRESS = process.env.NEXT_PUBLIC_ECOMMERCE_CONTRACT_ADDRESS || "";

interface PaymentButtonProps {
  signer: JsonRpcSigner;
  amount: string;
  invoiceId: string;
  onSuccess: (txHash: string) => void;
  onError: (msg: string) => void;
}

export default function PaymentButton({
  signer,
  amount,
  invoiceId,
  onSuccess,
  onError,
}: PaymentButtonProps) {
  const [status, setStatus] = useState<
    "idle" | "checking" | "approving" | "paying" | "success" | "error"
  >("idle");

  const handlePay = async () => {
    try {
      setStatus("checking");

      const tokenContract = new Contract(EUROTOKEN_ADDRESS, EuroTokenABI, signer);
      const ecommerceContract = new Contract(ECOMMERCE_ADDRESS, EcommerceABI, signer);
      const addr = await signer.getAddress();

      // Check balance
      const balance = await tokenContract.balanceOf(addr);
      const amountWei = parseUnits(amount, 6);

      if (balance < amountWei) {
        onError(
          `Insufficient balance. You have ${formatUnits(balance, 6)} EURT but need ${amount} EURT.`
        );
        setStatus("error");
        return;
      }

      // Approve tokens
      setStatus("approving");
      const approveTx = await tokenContract.approve(ECOMMERCE_ADDRESS, amountWei);
      await approveTx.wait();

      // Process payment
      setStatus("paying");
      const payTx = await ecommerceContract.processPayment(BigInt(invoiceId));
      const receipt = await payTx.wait();

      setStatus("success");
      onSuccess(receipt.hash);
    } catch (err: unknown) {
      setStatus("error");
      onError(err instanceof Error ? err.message : "Payment failed");
    }
  };

  const label = {
    idle: `Pay ${amount} EURT`,
    checking: "Checking balance...",
    approving: "Approve token transfer...",
    paying: "Processing payment...",
    success: "✓ Payment Complete!",
    error: `Retry — Pay ${amount} EURT`,
  };

  return (
    <button
      onClick={handlePay}
      disabled={status === "checking" || status === "approving" || status === "paying" || status === "success"}
      className={`w-full rounded-lg px-6 py-4 font-semibold text-lg transition ${
        status === "success"
          ? "bg-green-700 text-white"
          : "bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white"
      }`}
    >
      {label[status]}
    </button>
  );
}
