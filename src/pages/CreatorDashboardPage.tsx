import { useEffect, useState } from 'react';
import { ethers } from 'ethers';
import { Loader2, BarChart3, XCircle } from 'lucide-react';
import { getWeb3Provider, getContract, checkNetwork, formatPrice, fetchNFTMetadata, NFTItem } from '../utils/web3Utils';

export default function CreatorDashboardPage() {
  const [nfts, setNfts] = useState<NFTItem[]>([]);
  const [loadingState, setLoadingState] = useState<'loading' | 'loaded' | 'empty'>('loading');
  const [canceling, setCanceling] = useState<number | null>(null);

  useEffect(() => {
    loadListedNFTs();
  }, []);

  const loadListedNFTs = async () => {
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
      const data = await contract.fetchItemsListed();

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
      console.error('Error loading listed NFTs:', error);
      alert('Please connect your wallet to view your dashboard');
      setLoadingState('empty');
    }
  };

  const cancelListing = async (tokenId: number) => {
    try {
      setCanceling(tokenId);
      const provider = await getWeb3Provider();
      const { isValid, chainId } = await checkNetwork(provider);

      if (!isValid) {
        alert('Please switch to a supported network');
        setCanceling(null);
        return;
      }

      const signer = provider.getSigner();
      const contract = getContract(signer, chainId);

      const transaction = await contract.cancelItemListing(tokenId);
      await transaction.wait();

      await loadListedNFTs();
      alert('Listing cancelled successfully!');
    } catch (error) {
      console.error('Error canceling listing:', error);
      alert('Error canceling listing. Please try again.');
    } finally {
      setCanceling(null);
    }
  };

  if (loadingState === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600 text-lg">Loading your listings...</p>
        </div>
      </div>
    );
  }

  if (loadingState === 'empty') {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-gray-700 mb-2">No Active Listings</h2>
          <p className="text-gray-500">You haven't listed any NFTs for sale yet.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Creator Dashboard</h1>
        <p className="text-gray-600">Manage your NFT listings</p>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-blue-600 font-medium">Active Listings</p>
            <p className="text-2xl font-bold text-blue-900">{nfts.length}</p>
          </div>
          <BarChart3 className="w-12 h-12 text-blue-600" />
        </div>
      </div>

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
              <div className="mb-4">
                <p className="text-xs text-gray-500">Listed Price</p>
                <p className="text-lg font-bold text-blue-600">{nft.price} ETH</p>
              </div>
              <button
                onClick={() => cancelListing(nft.tokenId)}
                disabled={canceling === nft.tokenId}
                className="w-full bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {canceling === nft.tokenId ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Canceling...
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4" />
                    Cancel Listing
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
