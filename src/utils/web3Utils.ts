import { ethers } from 'ethers';
import Web3Modal from 'web3modal';
import axios from 'axios';
import { getContractAddress, ALLOWED_CHAIN_IDS, NETWORK_NAMES, INFURA_URL, PINATA_API_URL, PINATA_KEY, PINATA_SECRET } from '../config/web3Config';
import NFTMarketplace from '../abi/NFTMarketplace.json';

export interface NFTItem {
  tokenId: number;
  price: string;
  seller: string;
  owner: string;
  name: string;
  image: string;
  description: string;
}

export const getProvider = () => {
  return new ethers.providers.JsonRpcProvider(INFURA_URL);
};

export const getWeb3Provider = async () => {
  const web3Modal = new Web3Modal({
    cacheProvider: false,
  });
  const connection = await web3Modal.connect();
  return new ethers.providers.Web3Provider(connection);
};

export const getContract = (signerOrProvider: ethers.Signer | ethers.providers.Provider, chainId: number) => {
  const contractAddress = getContractAddress(chainId);
  return new ethers.Contract(contractAddress, NFTMarketplace.abi, signerOrProvider);
};

export const checkNetwork = async (provider: ethers.providers.Web3Provider): Promise<{ isValid: boolean; chainId: number }> => {
  const network = await provider.getNetwork();
  const isValid = ALLOWED_CHAIN_IDS.includes(network.chainId);
  return { isValid, chainId: network.chainId };
};

export const getNetworkName = (chainId: number): string => {
  return NETWORK_NAMES[chainId] || 'Unknown Network';
};

export const uploadToIPFS = async (data: { name: string; description: string; image: string }) => {
  try {
    const response = await axios.post(PINATA_API_URL, data, {
      headers: {
        'Content-Type': 'application/json',
        pinata_api_key: PINATA_KEY,
        pinata_secret_api_key: PINATA_SECRET,
      },
    });

    const ipfsHash = response.data.IpfsHash;
    return `https://gateway.pinata.cloud/ipfs/${ipfsHash}`;
  } catch (error) {
    console.error('Error uploading to IPFS:', error);
    throw error;
  }
};

export const uploadFileToIPFS = async (file: File): Promise<string> => {
  try {
    const formData = new FormData();
    formData.append('file', file);

    const response = await axios.post('https://api.pinata.cloud/pinning/pinFileToIPFS', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        pinata_api_key: PINATA_KEY,
        pinata_secret_api_key: PINATA_SECRET,
      },
    });

    const ipfsHash = response.data.IpfsHash;
    return `https://gateway.pinata.cloud/ipfs/${ipfsHash}`;
  } catch (error) {
    console.error('Error uploading file to IPFS:', error);
    throw error;
  }
};

export const fetchNFTMetadata = async (tokenURI: string) => {
  try {
    const response = await axios.get(tokenURI);
    return response.data;
  } catch (error) {
    console.error('Error fetching NFT metadata:', error);
    throw error;
  }
};

export const formatPrice = (price: ethers.BigNumber): string => {
  return ethers.utils.formatEther(price);
};

export const parsePrice = (price: string): ethers.BigNumber => {
  return ethers.utils.parseEther(price);
};
