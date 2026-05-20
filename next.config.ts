import type { NextConfig } from 'next'
import withPWA from 'next-pwa'

const nextConfig: NextConfig = {
  reactStrictMode: true,

  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'ALLOWALL', // 👈 force override
          },
          {
            key: 'Content-Security-Policy',
            value: "frame-ancestors *", // 👈 test first
          },
        ],
      },
    ]
  },
}

export default withPWA({
  dest: 'public',
  disable: false,
})(nextConfig)