import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  serverExternalPackages: [
    '@temporalio/client',
    '@temporalio/worker',
    '@temporalio/common',
    '@temporalio/activity',
  ],
  async rewrites() {
    return [
      {
        source: '/supplierA/hotels',
        destination: '/api/supplierA/hotels',
      },
      {
        source: '/supplierB/hotels',
        destination: '/api/supplierB/hotels',
      },
    ];
  },
};

export default nextConfig;
