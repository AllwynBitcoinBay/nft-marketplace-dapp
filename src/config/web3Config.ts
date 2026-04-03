// Network configuration
export const SEPOLIA_CONTRACT_ADDRESS = "0x42282279d9E1C12e88b76314317F2f2328fd57cd";
export const SEPOLIA_CHAIN_ID = 11155111;

export const POLYGON_CONTRACT_ADDRESS = "DEPLOY_TO_POLYGON_FIRST";
export const POLYGON_CHAIN_ID = 137;

export const LOCALHOST_CHAIN_ID = 31337;
export const HARDHAT_CHAIN_ID = 1337;

// Helper function to get contract address based on network
export const getContractAddress = (chainId: number): string => {
  if (chainId === SEPOLIA_CHAIN_ID) {
    return SEPOLIA_CONTRACT_ADDRESS;
  } else if (chainId === POLYGON_CHAIN_ID) {
    return POLYGON_CONTRACT_ADDRESS;
  }
  return SEPOLIA_CONTRACT_ADDRESS; // fallback to Sepolia
};

// Infura RPC URL for read-only operations
export const INFURA_URL = `https://sepolia.infura.io/v3/${import.meta.env.VITE_INFURA_API_KEY}`;

// Pinata configuration for IPFS uploads
export const PINATA_KEY = import.meta.env.VITE_PINATA_API_KEY;
export const PINATA_SECRET = import.meta.env.VITE_PINATA_SECRET;
export const PINATA_API_URL = "https://api.pinata.cloud/pinning/pinJSONToIPFS";

// Allowed networks for the marketplace
export const ALLOWED_CHAIN_IDS = [
  SEPOLIA_CHAIN_ID,
  POLYGON_CHAIN_ID,
  LOCALHOST_CHAIN_ID,
  HARDHAT_CHAIN_ID
];

// Network names for display
export const NETWORK_NAMES: Record<number, string> = {
  [SEPOLIA_CHAIN_ID]: "Sepolia Testnet",
  [POLYGON_CHAIN_ID]: "Polygon Mainnet",
  [LOCALHOST_CHAIN_ID]: "Localhost",
  [HARDHAT_CHAIN_ID]: "Hardhat"
};
