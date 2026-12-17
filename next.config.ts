import type { NextConfig } from "next";

const MODAL_API_BASE_URL = (
  process.env.BACKEND_API_URL ||
  "https://leonardodcomp--auralex-consulta-api.us-east.modal.run"
).replace(/\/+$/, "");

const nextConfig: NextConfig = {
  async rewrites() {
    return {
      beforeFiles: [],
      afterFiles: [],
      fallback: [
        {
          source: "/api/:path*",
          destination: `${MODAL_API_BASE_URL}/:path*`,
        },
      ],
    };
  },
};

export default nextConfig;
