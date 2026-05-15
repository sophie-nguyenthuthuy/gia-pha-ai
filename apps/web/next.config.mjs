/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: { typedRoutes: true },
  // Ảnh sổ họ / bia mộ — cho phép load từ MinIO local + bucket prod.
  images: {
    remotePatterns: [
      { protocol: 'http', hostname: 'localhost', port: '9000' },
      { protocol: 'https', hostname: '*.s3.ap-southeast-1.amazonaws.com' },
    ],
  },
};
export default nextConfig;
