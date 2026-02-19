"use client";

import { useState, useEffect, useCallback } from "react";
import { BrowserProvider, JsonRpcSigner } from "ethers";

declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
      on: (event: string, handler: (...args: unknown[]) => void) => void;
      removeListener: (event: string, handler: (...args: unknown[]) => void) => void;
    };
  }
}

export function useWallet() {
  const [address, setAddress] = useState<string>("");
  const [signer, setSigner] = useState<JsonRpcSigner | null>(null);
  const [provider, setProvider] = useState<BrowserProvider | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string>("");

  const connect = useCallback(async () => {
    if (!window.ethereum) {
      setError("MetaMask not detected.");
      return;
    }
    setIsConnecting(true);
    setError("");
    try {
      const bp = new BrowserProvider(window.ethereum);
      const accounts = (await window.ethereum.request({ method: "eth_requestAccounts" })) as string[];
      const s = await bp.getSigner();
      setProvider(bp);
      setSigner(s);
      setAddress(accounts[0]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Connection failed");
    } finally {
      setIsConnecting(false);
    }
  }, []);

  useEffect(() => {
    if (!window.ethereum) return;
    const handler = (...args: unknown[]) => {
      const accs = args[0] as string[];
      if (accs.length === 0) { setAddress(""); setSigner(null); }
      else { setAddress(accs[0]); connect(); }
    };
    window.ethereum.on("accountsChanged", handler);
    return () => { window.ethereum?.removeListener("accountsChanged", handler); };
  }, [connect]);

  return { address, signer, provider, isConnecting, error, connect };
}
