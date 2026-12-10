/**
 * Preferências guardadas só no aparelho (localStorage): local aproximado, praias favoritas e
 * app de navegação. Nada disso é enviado ao servidor. Aqui ficam só as funções puras; a leitura
 * do navegador está em `src/lib/aparelho.ts`.
 */

export const CHAVE_LOCAL = "marola-local";
export const CHAVE_FAVORITOS = "marola-favoritos";
export const CHAVE_NAVEGACAO = "marola-navegacao";

/** Validade do local guardado: depois disso, pede de novo. */
export const VALIDADE_LOCAL_MS = 6 * 60 * 60 * 1000;

export interface LocalAproximado {
  lat: number;
  lng: number;
  em: number;
}

/** Arredonda para 2 casas (~1 km): suficiente para estimar distância, sem guardar o ponto exato. */
export function arredondarLocal(lat: number, lng: number, em: number): LocalAproximado {
  const r = (n: number) => Math.round(n * 100) / 100;
  return { lat: r(lat), lng: r(lng), em };
}

export function lerLocal(raw: string | null, agora: number): LocalAproximado | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as Partial<LocalAproximado>;
    if (typeof v.lat !== "number" || typeof v.lng !== "number" || typeof v.em !== "number")
      return null;
    if (Math.abs(v.lat) > 90 || Math.abs(v.lng) > 180) return null;
    if (agora - v.em > VALIDADE_LOCAL_MS) return null;
    return { lat: v.lat, lng: v.lng, em: v.em };
  } catch {
    return null;
  }
}

const SLUG = /^[a-z0-9-]{1,80}$/;

export function lerFavoritos(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const v: unknown = JSON.parse(raw);
    if (!Array.isArray(v)) return [];
    return [...new Set(v.filter((s): s is string => typeof s === "string" && SLUG.test(s)))];
  } catch {
    return [];
  }
}

export function alternarFavorito(lista: string[], slug: string): string[] {
  return lista.includes(slug) ? lista.filter((s) => s !== slug) : [...lista, slug];
}

export const APPS_NAVEGACAO = ["google", "waze", "apple"] as const;
export type AppNavegacao = (typeof APPS_NAVEGACAO)[number];

export const ROTULO_APP: Record<AppNavegacao, string> = {
  google: "Google Maps",
  waze: "Waze",
  apple: "Apple Maps",
};

export function lerAppNavegacao(raw: string | null): AppNavegacao {
  return APPS_NAVEGACAO.includes(raw as AppNavegacao) ? (raw as AppNavegacao) : "google";
}

/** Link que abre a rota de carro até o ponto no app escolhido. */
export function linkNavegacao(app: AppNavegacao, lat: number, lng: number): string {
  const ll = `${lat.toFixed(6)},${lng.toFixed(6)}`;
  switch (app) {
    case "waze":
      return `https://waze.com/ul?ll=${ll}&navigate=yes`;
    case "apple":
      return `https://maps.apple.com/?daddr=${ll}&dirflg=d`;
    default:
      return `https://www.google.com/maps/dir/?api=1&destination=${ll}&travelmode=driving`;
  }
}
