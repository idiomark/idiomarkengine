/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@pcp/core', '@pcp/adapters-github'],
  experimental: {
    serverComponentsExternalPackages: ['@pcp/core', '@pcp/adapters-github']
  }
}

module.exports = nextConfig
