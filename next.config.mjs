const prod = process.env.NODE_ENV === 'production';
const csp = [
  "default-src 'self'", "img-src 'self' data: blob:", "media-src 'self' blob:", "font-src 'self'",
  "style-src 'self' 'unsafe-inline'", "script-src 'self' 'unsafe-inline'", "connect-src 'self'",
  "frame-ancestors 'none'", "base-uri 'self'", "form-action 'self'", "object-src 'none'",
].join('; ');
const security = [
  { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
  { key: 'Referrer-Policy', value: 'no-referrer' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  ...(prod ? [{ key: 'Content-Security-Policy', value: csp }, { key: 'Strict-Transport-Security', value: 'max-age=31536000' }] : []),
];
/** @type {import('next').NextConfig} */
export default {
  outputFileTracingIncludes: {
    '/api/media': ['./data-private/**/*'],
    '/api/media-token': ['./data-private/members.json'],
    '/api/login': ['./data-private/members.json'],
    '/wrapped': ['./data-private/members.json'],
    '/': ['./data-private/members.json'],
  },
  poweredByHeader: false,
  reactStrictMode: true,
  async headers() {
    const noStore = { key: 'Cache-Control', value: 'private, no-store, no-cache, max-age=0, must-revalidate' };
    return [
      { source: '/:path*', headers: security },
      { source: '/', headers: [noStore] },
      { source: '/wrapped', headers: [noStore] },
    ];
  },
};
