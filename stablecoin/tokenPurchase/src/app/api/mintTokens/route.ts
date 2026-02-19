import { NextResponse } from "next/server";
import { ethers } from "ethers";
import EuroTokenABI from "../../../abis/EuroToken.json";

const RPC_URL = process.env.RPC_URL || "http://localhost:8545";
const PRIVATE_KEY = process.env.WALLET_PRIVATE_KEY || "";
const EUROTOKEN_ADDRESS = process.env.NEXT_PUBLIC_EUROTOKEN_CONTRACT_ADDRESS || "";

export async function POST(request: Request) {
  try {
    const { walletAddress, amount } = await request.json();

    if (!walletAddress || !amount || amount <= 0) {
      return NextResponse.json({ error: "Invalid parameters" }, { status: 400 });
    }

    if (!PRIVATE_KEY || !EUROTOKEN_ADDRESS) {
      return NextResponse.json(
        { error: "Server not configured. Set WALLET_PRIVATE_KEY and EUROTOKEN_CONTRACT_ADDRESS." },
        { status: 500 }
      );
    }

    // Connect to blockchain and mint tokens
    const provider = new ethers.JsonRpcProvider(RPC_URL);
    const wallet = new ethers.Wallet(PRIVATE_KEY, provider);
    const contract = new ethers.Contract(EUROTOKEN_ADDRESS, EuroTokenABI, wallet);

    // Convert amount to 6 decimals
    const tokenAmount = ethers.parseUnits(amount.toString(), 6);

    const tx = await contract.mint(walletAddress, tokenAmount);
    const receipt = await tx.wait();

    return NextResponse.json({
      success: true,
      txHash: receipt.hash,
      amount: amount,
      walletAddress,
    });
  } catch (err: unknown) {
    console.error("mintTokens error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Mint failed" },
      { status: 500 }
    );
  }
}
