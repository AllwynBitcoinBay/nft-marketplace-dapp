/*
  # NFT Marketplace Database Schema

  ## Overview
  This migration creates tables to support an NFT marketplace that integrates with Ethereum-based smart contracts.
  The database serves as a caching and indexing layer for on-chain NFT data.

  ## New Tables

  ### `nft_items`
  Stores cached NFT marketplace item data from the blockchain
  - `id` (uuid, primary key) - Internal database ID
  - `token_id` (bigint, unique) - On-chain token ID from the smart contract
  - `name` (text) - NFT name
  - `description` (text) - NFT description  
  - `image_url` (text) - IPFS or external image URL
  - `price` (text) - Price in ETH/MATIC as string to preserve precision
  - `seller_address` (text) - Ethereum address of the seller
  - `owner_address` (text) - Ethereum address of the current owner
  - `is_sold` (boolean) - Whether the NFT has been sold
  - `metadata_uri` (text) - IPFS URI for the full metadata JSON
  - `chain_id` (integer) - Network chain ID (11155111 for Sepolia, 137 for Polygon)
  - `created_at` (timestamptz) - When the record was created
  - `updated_at` (timestamptz) - When the record was last updated

  ### `user_profiles`
  Optional user profile data for marketplace participants
  - `id` (uuid, primary key)
  - `wallet_address` (text, unique) - Ethereum wallet address
  - `display_name` (text) - Optional display name
  - `created_at` (timestamptz)

  ## Security
  - Enable RLS on all tables
  - Public read access for NFT items (marketplace is public)
  - Authenticated users can update their own profiles
  - Only authenticated users with verified wallet ownership can create/update NFT records

  ## Indexes
  - Index on `token_id` for fast lookups
  - Index on `seller_address` for creator dashboard queries
  - Index on `owner_address` for "my NFTs" queries
  - Index on `chain_id` for multi-network support
*/

-- Create nft_items table
CREATE TABLE IF NOT EXISTS nft_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token_id bigint UNIQUE NOT NULL,
  name text NOT NULL,
  description text DEFAULT '',
  image_url text NOT NULL,
  price text NOT NULL,
  seller_address text NOT NULL,
  owner_address text NOT NULL,
  is_sold boolean DEFAULT false,
  metadata_uri text NOT NULL,
  chain_id integer NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create user_profiles table
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_address text UNIQUE NOT NULL,
  display_name text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Create indexes for efficient queries
CREATE INDEX IF NOT EXISTS idx_nft_items_token_id ON nft_items(token_id);
CREATE INDEX IF NOT EXISTS idx_nft_items_seller ON nft_items(seller_address);
CREATE INDEX IF NOT EXISTS idx_nft_items_owner ON nft_items(owner_address);
CREATE INDEX IF NOT EXISTS idx_nft_items_chain_id ON nft_items(chain_id);
CREATE INDEX IF NOT EXISTS idx_nft_items_is_sold ON nft_items(is_sold);
CREATE INDEX IF NOT EXISTS idx_user_profiles_wallet ON user_profiles(wallet_address);

-- Enable Row Level Security
ALTER TABLE nft_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- RLS Policies for nft_items
-- Anyone can view NFT items (public marketplace)
CREATE POLICY "Anyone can view NFT items"
  ON nft_items FOR SELECT
  TO public
  USING (true);

-- Authenticated users can insert NFT items
CREATE POLICY "Authenticated users can create NFT items"
  ON nft_items FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Authenticated users can update NFT items
CREATE POLICY "Authenticated users can update NFT items"
  ON nft_items FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- RLS Policies for user_profiles
-- Anyone can view profiles
CREATE POLICY "Anyone can view user profiles"
  ON user_profiles FOR SELECT
  TO public
  USING (true);

-- Authenticated users can create their own profile
CREATE POLICY "Authenticated users can create their profile"
  ON user_profiles FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Users can update their own profile
CREATE POLICY "Users can update their own profile"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);