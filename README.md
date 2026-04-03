# NFT Marketplace

A decentralized NFT marketplace built with React, Vite, TypeScript, and Ethereum smart contracts. This marketplace allows users to mint, buy, sell, and resell NFTs on supported blockchain networks.

## Features

- **Browse NFTs**: View all NFTs currently listed on the marketplace
- **Create & Mint NFTs**: Upload images to IPFS and mint new NFTs
- **Buy NFTs**: Purchase NFTs directly from the marketplace
- **My NFTs**: View all NFTs you own
- **Resell NFTs**: List your owned NFTs for resale
- **Creator Dashboard**: Manage your active listings and cancel them if needed
- **Multi-Network Support**: Works on Sepolia testnet, Polygon mainnet, and local networks

## Tech Stack

- **Frontend**: React 18 + Vite + TypeScript + Tailwind CSS
- **Web3**: ethers.js v5 + Web3Modal
- **Storage**: IPFS via Pinata
- **Database**: Supabase (for optional caching/indexing)
- **Smart Contract**: Solidity (NFTMarketplace.sol)
- **Icons**: Lucide React

## Smart Contract Details

**Contract Address (Sepolia)**: `0x42282279d9E1C12e88b76314317F2f2328fd57cd`

### Key Functions

- `createToken()` - Mint a new NFT and list it for sale
- `createMarketSale()` - Purchase an NFT
- `fetchMarketItems()` - Get all unsold NFTs
- `fetchMyNFTs()` - Get NFTs owned by the caller
- `fetchItemsListed()` - Get NFTs listed by the caller
- `resellToken()` - List an owned NFT for resale
- `cancelItemListing()` - Cancel an active listing
- `getListingPrice()` - Get the current listing fee (0.0005 ETH)

## Setup & Installation

### Prerequisites

- Node.js 18+ and npm
- MetaMask or another Web3 wallet
- Test ETH on Sepolia testnet (get from [Sepolia faucet](https://sepoliafaucet.com/))

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd nft-marketplace
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
The project uses the following configuration in `src/config/web3Config.ts`:
- Sepolia contract address
- Pinata API credentials for IPFS
- Network configurations

4. Start the development server:
```bash
npm run dev
```

5. Build for production:
```bash
npm run build
```

## Usage

### For Users

1. **Connect Wallet**: Click on any page and connect your MetaMask wallet when prompted
2. **Browse Marketplace**: Navigate to the home page to see all available NFTs
3. **Buy an NFT**: Click "Buy" on any NFT you want to purchase
4. **View Your NFTs**: Go to "My NFTs" to see all NFTs you own
5. **Resell NFTs**: Enter a price and click "List for Resale" on any of your NFTs

### For Creators

1. **Create NFT**:
   - Go to "Create NFT" page
   - Upload an image (PNG, JPG, GIF)
   - Enter name, description, and price
   - Click "Create & List NFT"
   - Confirm two transactions (approval + minting)

2. **Manage Listings**:
   - Go to "Dashboard" to see all your active listings
   - Cancel any listing by clicking "Cancel Listing"

## Network Support

### Sepolia Testnet (Recommended for Testing)
- **Chain ID**: 11155111
- **Contract**: `0x42282279d9E1C12e88b76314317F2f2328fd57cd`
- **Get Test ETH**: [Sepolia Faucet](https://sepoliafaucet.com/)

### Polygon Mainnet (Production)
- **Chain ID**: 137
- **Contract**: To be deployed
- **Lower fees**: ~$0.001 per transaction

### Local Networks
- **Hardhat**: Chain ID 31337
- **Localhost**: Chain ID 1337

## Database Schema

The project includes a Supabase database schema for optional NFT metadata caching:

### Tables

- **nft_items**: Cached NFT marketplace data
- **user_profiles**: User profile information

This is optional and the marketplace works entirely on-chain without the database.

## Cost Structure

- **Listing Fee**: 0.0005 ETH (paid to contract owner)
- **Gas Fees**: Varies by network
  - Sepolia: ~0.001-0.003 ETH
  - Polygon: ~0.001 MATIC (~$0.0007)

## Security Features

- ReentrancyGuard on all payment functions
- Row Level Security (RLS) on database tables
- Minter whitelist for NFT creation
- Owner-only functions for contract management

## Development

### Project Structure

```
src/
├── abi/                    # Smart contract ABIs
├── components/             # React components
│   ├── Layout.tsx
│   └── Navbar.tsx
├── config/                 # Configuration files
│   └── web3Config.ts
├── pages/                  # Page components
│   ├── HomePage.tsx
│   ├── CreateNFTPage.tsx
│   ├── MyNFTsPage.tsx
│   └── CreatorDashboardPage.tsx
├── utils/                  # Utility functions
│   └── web3Utils.ts
├── App.tsx                 # Main app component
└── main.tsx               # Entry point
```

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run typecheck` - Run TypeScript type checking

## Troubleshooting

### Common Issues

1. **"Please connect your wallet"**
   - Make sure MetaMask is installed and unlocked
   - Refresh the page and try again

2. **"Please switch to supported network"**
   - Switch your wallet to Sepolia testnet or Polygon mainnet
   - Check that your wallet is on the correct network

3. **Transaction Failed**
   - Ensure you have enough ETH/MATIC for gas fees
   - Check that you're sending the correct amount for purchases
   - Verify the listing fee is included when creating/listing NFTs

4. **Images not loading**
   - IPFS can be slow sometimes, wait a few moments
   - Check your internet connection
   - Verify the image was uploaded successfully to Pinata

## Future Enhancements

- Auction functionality
- Collection support
- Search and filtering
- Favorite/wishlist features
- User profiles and reputation
- Royalty payments to creators
- Bulk operations
- Advanced analytics

## License

MIT

## Support

For issues or questions, please open an issue on GitHub or contact the development team.
