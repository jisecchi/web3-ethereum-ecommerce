"use client";

import { useState, useEffect, useCallback } from "react";
import { Contract, JsonRpcSigner, formatUnits } from "ethers";
import EuroTokenABI from "../abis/EuroToken.json";

const EUROTOKEN_ADDRESS = process.env.NEXT_PUBLIC_EUROTOKEN_CONTRACT_ADDRESS || "";

export function useEuroToken(signer: JsonRpcSigner | null) {
  const [balance, setBalance] = useState<string>("0");
  const [contract, setContract] = useState<Contract | null>(null);

  useEffect(() => {
    if (signer && EUROTOKEN_ADDRESS) {
      const c = new Contract(EUROTOKEN_ADDRESS, EuroTokenABI, signer);
      setContract(c);
    }
  }, [signer]);

  const fetchBalance = useCallback(async () => {
    if (!contract || !signer) return;
    try {
      const addr = await signer.getAddress();
      const bal = await contract.balanceOf(addr);
      setBalance(formatUnits(bal, 6));
    } catch (err) {
      console.error("Error fetching balance:", err);
    }
  }, [contract, signer]);

  useEffect(() => {
    fetchBalance();
  }, [fetchBalance]);

  return { balance, fetchBalance, contract };
}
