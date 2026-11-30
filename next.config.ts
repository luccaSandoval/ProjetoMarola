import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Usamos o modelo de cache "tradicional" (revalidate / force-dynamic) no MVP.
  // Quando o projeto estabilizar, avaliar migrar para cacheComponents.
  // Em ambientes onde o navegador não alcança o Supabase direto (ex.: GitHub Codespaces),
  // o app repassa /supabase/* para o endereço interno.
  async rewrites() {
    const interna = process.env.SUPABASE_URL_INTERNA;
    return interna ? [{ source: "/supabase/:caminho*", destination: `${interna}/:caminho*` }] : [];
  },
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
