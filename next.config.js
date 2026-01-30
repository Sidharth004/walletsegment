/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  // Fix for Alchemy SDK compatibility with Next.js 14
  experimental: {
    serverComponentsExternalPackages: ['alchemy-sdk'],
  },
  webpack: (config, { isServer }) => {
    if (isServer) {
      // Ensure proper handling of node modules in server-side code
      config.externals = config.externals || [];
      config.externals.push({
        'alchemy-sdk': 'alchemy-sdk',
      });
    }
    return config;
  },
}

module.exports = nextConfig
