/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@pcp/core', '@pcp/adapters-github'],
  experimental: {
    serverComponentsExternalPackages: ['@pcp/core']
  }
}

module.exports = nextConfig
