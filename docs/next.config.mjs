/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The library is consumed from source via the workspace link during local
  // development, so Next must compile it rather than treating it as a
  // pre-built external. Also means edits to the library hot-reload here.
  transpilePackages: ["hosanna-ui"],
};

export default nextConfig;
