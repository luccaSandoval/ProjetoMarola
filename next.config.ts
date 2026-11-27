import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Usamos o modelo de cache "tradicional" (revalidate / force-dynamic) no MVP.
  // Quando o projeto estabilizar, avaliar migrar para cacheComponents.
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
