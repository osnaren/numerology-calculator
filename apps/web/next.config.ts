import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

const config: NextConfig = {
  reactStrictMode: true,
  // Workspace packages ship TypeScript source; Next compiles them with the app.
  transpilePackages: [
    '@naazhi/audio',
    '@naazhi/content',
    '@naazhi/core',
    '@naazhi/i18n',
    '@naazhi/motion',
    '@naazhi/numerology',
    '@naazhi/three',
    '@naazhi/ui',
  ],
  // Next writes AGENTS.md files in dev unless told not to; the repo keeps its own docs.
  agentRules: false,
  experimental: {
    optimizePackageImports: ['@react-three/drei', 'gsap'],
    agentUpgrade: false,
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

export default withNextIntl(config);
