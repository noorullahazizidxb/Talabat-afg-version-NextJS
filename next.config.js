/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,

  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'http', hostname: '**' },
      { protocol: 'https', hostname: '**' },
    ],
    unoptimized: true,
  },

  // The Docker image runs the standalone server; `npm start` uses the normal build.
  output: process.env.NEXT_OUTPUT === 'standalone' ? 'standalone' : undefined,

  productionBrowserSourceMaps: false,
  poweredByHeader: false,

  async redirects() {
    return [
      { source: '/checkout', destination: '/order', permanent: false },
      { source: '/auth/login', destination: '/auth', permanent: false },
      { source: '/catagory/order', destination: '/restaurants', permanent: false },
      { source: '/catagory/grocery', destination: '/grocery', permanent: false },
      { source: '/catagory/flowers', destination: '/flowers', permanent: false },
    ];
  },

  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          // Deliberately narrow: scripts are not restricted, so the theme bootstrap keeps working.
          { key: 'Content-Security-Policy', value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'" },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          // Google Identity Services opens a popup that must be able to talk back.
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(self)' },
        ],
      },
    ];
  },

  // 'output: export' removed — incompatible with API routes (/api/theme-tokens).
  // Pages without server-side data are automatically statically pre-rendered by Next.js.
};

module.exports = nextConfig;
