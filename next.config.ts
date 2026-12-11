import type { NextConfig } from "next";

/**
 * Endereços externos de onde o app é aberto quando o servidor enxerga outro host
 * (ex.: GitHub Codespaces, túneis). Sem isso o Next recusa as Server Actions (login do admin,
 * formulários) por proteção contra CSRF.
 * - No Codespaces é detectado sozinho.
 * - Em outros casos, use ORIGENS_PERMITIDAS="meu-tunel.com,*.meu-tunel.com".
 */
function origensExtras(): string[] {
  const lista = (process.env.ORIGENS_PERMITIDAS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const { CODESPACE_NAME, GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN } = process.env;
  if (CODESPACE_NAME && GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN) {
    lista.push(`${CODESPACE_NAME}-3000.${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN}`);
  }
  return lista;
}

const origens = origensExtras();

const nextConfig: NextConfig = {
  // Usamos o modelo de cache "tradicional" (revalidate / force-dynamic) no MVP.
  // Quando o projeto estabilizar, avaliar migrar para cacheComponents.

  allowedDevOrigins: origens,
  experimental: {
    serverActions: { allowedOrigins: origens },
  },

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
