import { useState, FormEvent, ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ethers } from 'ethers';
import { Loader2, Upload, Image as ImageIcon } from 'lucide-react';
import { getWeb3Provider, getContract, checkNetwork, uploadToIPFS, uploadFileToIPFS, parsePrice } from '../utils/web3Utils';

export default function CreateNFTPage() {
  const navigate = useNavigate();
  const [formInput, setFormInput] = useState({
    name: '',
    description: '',
    price: '',
  });
  const [fileUrl, setFileUrl] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setFileUrl(url);
    }
  };

  const createNFT = async (e: FormEvent) => {
    e.preventDefault();

    const { name, description, price } = formInput;
    if (!name || !description || !price || !selectedFile) {
      alert('Please fill in all fields and select an image');
      return;
    }

    try {
      setLoading(true);

      const imageUrl = await uploadFileToIPFS(selectedFile);

      const metadata = {
        name,
        description,
        image: imageUrl,
      };

      const metadataUrl = await uploadToIPFS(metadata);
      await createSale(metadataUrl, price);

      alert('NFT created successfully!');
      navigate('/');
    } catch (error) {
      console.error('Error creating NFT:', error);
      alert('Error creating NFT. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const createSale = async (tokenURI: string, priceValue: string) => {
    try {
      const provider = await getWeb3Provider();
      const { isValid, chainId } = await checkNetwork(provider);

      if (!isValid) {
        throw new Error('Please switch to Sepolia, Polygon, or Localhost network');
      }

      const signer = provider.getSigner();
      const contract = getContract(signer, chainId);
      const price = parsePrice(priceValue);
      const listingPrice = await contract.getListingPrice();

      const transaction = await contract.createToken(tokenURI, price, {
        value: listingPrice,
      });

      await transaction.wait();
    } catch (error) {
      console.error('Error creating sale:', error);
      throw error;
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Create New NFT</h1>

      <form onSubmit={createNFT} className="bg-white rounded-xl shadow-lg p-8">
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Upload Image
          </label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-500 transition-colors">
            {fileUrl ? (
              <div className="space-y-4">
                <img
                  src={fileUrl}
                  alt="Preview"
                  className="max-h-64 mx-auto rounded-lg"
                />
                <label className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg cursor-pointer hover:bg-blue-700 transition-colors">
                  <Upload className="w-4 h-4" />
                  Change Image
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>
            ) : (
              <label className="cursor-pointer">
                <ImageIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-2">Click to upload an image</p>
                <p className="text-sm text-gray-400">PNG, JPG, GIF up to 10MB</p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                  required
                />
              </label>
            )}
          </div>
        </div>

        <div className="mb-6">
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
            NFT Name
          </label>
          <input
            id="name"
            type="text"
            placeholder="Enter NFT name"
            value={formInput.name}
            onChange={(e) => setFormInput({ ...formInput, name: e.target.value })}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            required
          />
        </div>

        <div className="mb-6">
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
            Description
          </label>
          <textarea
            id="description"
            placeholder="Enter NFT description"
            value={formInput.description}
            onChange={(e) => setFormInput({ ...formInput, description: e.target.value })}
            rows={4}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
            required
          />
        </div>

        <div className="mb-8">
          <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-2">
            Price (ETH)
          </label>
          <input
            id="price"
            type="number"
            step="0.001"
            min="0"
            placeholder="0.01"
            value={formInput.price}
            onChange={(e) => setFormInput({ ...formInput, price: e.target.value })}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Creating NFT...
            </>
          ) : (
            'Create & List NFT'
          )}
        </button>
      </form>
    </div>
  );
}
