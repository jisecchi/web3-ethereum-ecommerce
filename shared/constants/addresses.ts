// Contract addresses — updated by restart-all.sh after deploy
export const ADDRESSES = {
  euroToken: process.env.NEXT_PUBLIC_EUROTOKEN_CONTRACT_ADDRESS || "",
  ecommerce: process.env.NEXT_PUBLIC_ECOMMERCE_CONTRACT_ADDRESS || "",
};

export const CHAIN_ID = 31337; // Anvil local
export const RPC_URL = "http://localhost:8545";
