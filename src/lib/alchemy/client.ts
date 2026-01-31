import { Alchemy, Network, AlchemySettings } from 'alchemy-sdk';

/**
 * Alchemy SDK configuration for Next.js 14 API routes
 * Uses server-side environment variable and custom fetch config
 */
const apiKey = process.env.ALCHEMY_API_KEY || process.env.NEXT_PUBLIC_ALCHEMY_API_KEY || '';

// Configuration for Next.js 14 compatibility
const settings: AlchemySettings = {
  apiKey: apiKey,
  network: Network.ETH_MAINNET,
};

/**
 * Singleton Alchemy SDK client instance
 * Used for all blockchain data fetching operations in API routes
 */
export const alchemyClient = new Alchemy(settings);

/**
 * Validates that Alchemy API key is configured
 * @throws Error if API key is not set
 */
export function validateAlchemyConfig(): void {
  if (!apiKey) {
    throw new Error(
      'ALCHEMY_API_KEY is not set. Please add it to your .env.local file.'
    );
  }
}

/**
 * Gets the current Alchemy network being used
 */
export function getAlchemyNetwork(): Network {
  return settings.network || Network.ETH_MAINNET;
}
