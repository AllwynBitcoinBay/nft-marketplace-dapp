import { useEffect, useState } from 'react';
import { ethers } from 'ethers';
import { Loader2, ShoppingCart } from 'lucide-react';
import { getProvider, getWeb3Provider, getContract, checkNetwork, formatPrice, parsePrice, fetchNFTMetadata, NFTItem } from '../utils/web3Utils';
import { SEPOLIA_CHAIN_ID } from '../config/web3Config';

export default function HomePage() {
  const [nfts, setNfts] = useState<NFTItem[]>([]);
  const [loadingState, setLoadingState] = useState<'loading' | 'loaded' | 'empty'>('loading');
  const [buying, setBuying] = useState<number | null>(null);

  useEffect(() => {
    loadNFTs();
  }, []);

  const loadNFTs = async () => {
    try {
      const provider = getProvider();
      const contract = getContract(provider, SEPOLIA_CHAIN_ID);
      const data = await contract.fetchMarketItems();

      const items = await Promise.all(
        data.map(async (i: any) => {
          const tokenURI = await contract.tokenURI(i.tokenId);
          const meta = await fetchNFTMetadata(tokenURI);
          const price = formatPrice(i.price);

          return {
            tokenId: i.tokenId.toNumber(),
            price,
            seller: i.seller,
            owner: i.owner,
            name: meta.name,
            image: meta.image,
            description: meta.description,
          };
        })
      );

      setNfts(items);
      setLoadingState(items.length > 0 ? 'loaded' : 'empty');
    } catch (error) {
      console.error('Error loading NFTs:', error);
      setLoadingState('empty');
    }
  };

  const buyNFT = async (nft: NFTItem) => {
    try {
      setBuying(nft.tokenId);
      const provider = await getWeb3Provider();
      const { isValid, chainId } = await checkNetwork(provider);

      if (!isValid) {
        alert('Please switch to Sepolia, Polygon, or Localhost (Hardhat) network');
        setBuying(null);
        return;
      }

      const signer = provider.getSigner();
      const contract = getContract(signer, chainId);
      const price = parsePrice(nft.price);

      const transaction = await contract.createMarketSale(nft.tokenId, { value: price });
      await transaction.wait();

      await loadNFTs();
      alert('NFT purchased successfully!');
    } catch (error) {
      console.error('Error buying NFT:', error);
      alert('Error purchasing NFT. Please try again.');
    } finally {
      setBuying(null);
    }
  };

  if (loadingState === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600 text-lg">Loading NFTs...</p>
        </div>
      </div>
    );
  }

  if (loadingState === 'empty') {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <ShoppingCart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-gray-700 mb-2">No Items in Marketplace</h2>
          <p className="text-gray-500">Check back later for new NFTs!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">NFT Marketplace</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {nfts.map((nft) => (
          <div
            key={nft.tokenId}
            className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300"
          >
            <div className="aspect-square relative overflow-hidden bg-gray-100">
              <img
                src={nft.image}
                alt={nft.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-4">
              <h3 className="text-xl font-semibold text-gray-800 mb-2 truncate">
                {nft.name}
              </h3>
              <p className="text-gray-600 text-sm mb-4 line-clamp-2 h-10">
                {nft.description}
              </p>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500">Price</p>
                  <p className="text-lg font-bold text-blue-600">{nft.price} ETH</p>
                </div>
                <button
                  onClick={() => buyNFT(nft)}
                  disabled={buying === nft.tokenId}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {buying === nft.tokenId ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Buying...
                    </>
                  ) : (
                    'Buy'
                  )}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
