import type { NextConfig } from "next";

// Backend CMS (NestJS, repo riêng) – trùng giá trị mặc định trong lib/api.ts
const apiUrl = (process.env.NEXT_PUBLIC_API_URL || "https://oanh-thu-spa-phun-theu-nail-backend-cms.onrender.com").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
    agentUpgrade: "security",
  },
  // Ảnh admin tải lên nằm ở backend nhưng nội dung lưu đường dẫn "/media/<file>" (backend chỉ nhận dạng này)
  // → chuyển tiếp sang backend; next/image tối ưu được như ảnh nội bộ
  async rewrites() {
    return [{ source: "/media/:file", destination: `${apiUrl}/media/:file` }];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
