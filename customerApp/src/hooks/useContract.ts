"use client";

import { useMemo } from "react";
import { Contract, JsonRpcSigner } from "ethers";
import EcommerceABI from "../abis/Ecommerce.json";
import EuroTokenABI from "../abis/EuroToken.json";

const ECOMMERCE_ADDRESS = process.env.NEXT_PUBLIC_ECOMMERCE_CONTRACT_ADDRESS || "";
const EUROTOKEN_ADDRESS = process.env.NEXT_PUBLIC_EUROTOKEN_CONTRACT_ADDRESS || "";

export function useContract(signer: JsonRpcSigner | null) {
  const ecommerce = useMemo(() => {
    if (!signer || !ECOMMERCE_ADDRESS) return null;
    return new Contract(ECOMMERCE_ADDRESS, EcommerceABI, signer);
  }, [signer]);

  const euroToken = useMemo(() => {
    if (!signer || !EUROTOKEN_ADDRESS) return null;
    return new Contract(EUROTOKEN_ADDRESS, EuroTokenABI, signer);
  }, [signer]);

  return { ecommerce, euroToken };
}
