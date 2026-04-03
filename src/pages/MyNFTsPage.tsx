import { useEffect, useState } from 'react';
import { ethers } from 'ethers';
import { Loader2, Wallet, Tag } from 'lucide-react';
import { getWeb3Provider, getContract, checkNetwork, formatPrice, parsePrice, fetchNFTMetadata, NFTItem } from '../utils/web3Utils';

export default function MyNFTsPage() {
  const [nfts, setNfts] = useState<NFTItem[]>([]);
  const [loadingState, setLoadingState] = useState<'loading' | 'loaded' | 'empty'>('loading');
  const [reselling, setReselling] = useState<number | null>(null);
  const [resalePrice, setResalePrice] = useState<{ [key: number]: string }>({});

  useEffect(() => {
    loadMyNFTs();
  }, []);

  const loadMyNFTs = async () => {
    try {
      const provider = await getWeb3Provider();
      const { isValid, chainId } = await checkNetwork(provider);

      if (!isValid) {
        alert('Please connect to a supported network');
        setLoadingState('empty');
        return;
      }

      const signer = provider.getSigner();
      const contract = getContract(signer, chainId);
      const data = await contract.fetchMyNFTs();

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
      console.error('Error loading my NFTs:', error);
      alert('Please connect your wallet to view your NFTs');
      setLoadingState('empty');
    }
  };

  const resellNFT = async (tokenId: number) => {
    const price = resalePrice[tokenId];
    if (!price || parseFloat(price) <= 0) {
      alert('Please enter a valid price');
      return;
    }

    try {
      setReselling(tokenId);
      const provider = await getWeb3Provider();
      const { isValid, chainId } = await checkNetwork(provider);

      if (!isValid) {
        alert('Please switch to a supported network');
        setReselling(null);
        return;
      }

      const signer = provider.getSigner();
      const contract = getContract(signer, chainId);
      const priceValue = parsePrice(price);
      const listingPrice = await contract.getListingPrice();

      const transaction = await contract.resellToken(tokenId, priceValue, {
        value: listingPrice,
      });

      await transaction.wait();
      await loadMyNFTs();
      alert('NFT listed for resale successfully!');
    } catch (error) {
      console.error('Error reselling NFT:', error);
      alert('Error listing NFT for resale. Please try again.');
    } finally {
      setReselling(null);
    }
  };

  if (loadingState === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600 text-lg">Loading your NFTs...</p>
        </div>
      </div>
    );
  }

  if (loadingState === 'empty') {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Wallet className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-gray-700 mb-2">No NFTs Owned</h2>
          <p className="text-gray-500">You don't own any NFTs yet. Purchase some from the marketplace!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">My NFTs</h1>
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
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    step="0.001"
                    min="0"
                    placeholder="Resale price (ETH)"
                    value={resalePrice[nft.tokenId] || ''}
                    onChange={(e) =>
                      setResalePrice({ ...resalePrice, [nft.tokenId]: e.target.value })
                    }
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                </div>
                <button
                  onClick={() => resellNFT(nft.tokenId)}
                  disabled={reselling === nft.tokenId}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {reselling === nft.tokenId ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Listing...
                    </>
                  ) : (
                    <>
                      <Tag className="w-4 h-4" />
                      List for Resale
                    </>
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
