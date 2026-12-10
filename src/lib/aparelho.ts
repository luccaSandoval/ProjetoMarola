"use client";

import { useSyncExternalStore } from "react";
import {
  arredondarLocal,
  CHAVE_FAVORITOS,
  CHAVE_LOCAL,
  CHAVE_NAVEGACAO,
  lerAppNavegacao,
  lerFavoritos,
  lerLocal,
  type AppNavegacao,
  type LocalAproximado,
} from "./preferencias";

/** Avisa os componentes da mesma aba (o evento "storage" só chega nas outras abas). */
const EVENTO = "marola-aparelho";

function ler(chave: string): string | null {
  try {
    return localStorage.getItem(chave);
  } catch {
    return null;
  }
}

function gravar(chave: string, valor: string | null) {
  try {
    if (valor === null) localStorage.removeItem(chave);
    else localStorage.setItem(chave, valor);
  } catch {}
  window.dispatchEvent(new Event(EVENTO));
}

function assinar(avisar: () => void) {
  window.addEventListener(EVENTO, avisar);
  window.addEventListener("storage", avisar);
  return () => {
    window.removeEventListener(EVENTO, avisar);
    window.removeEventListener("storage", avisar);
  };
}

/** Lê uma chave e converte, devolvendo o mesmo objeto enquanto o texto não mudar. */
function useChave<T>(chave: string, converter: (raw: string | null) => T, noServidor: T): T {
  const raw = useSyncExternalStore(
    assinar,
    () => ler(chave),
    () => undefined,
  );
  return raw === undefined ? noServidor : memo(chave, raw, converter);
}

const cache = new Map<string, { raw: string | null; valor: unknown }>();
function memo<T>(chave: string, raw: string | null, converter: (raw: string | null) => T): T {
  const c = cache.get(chave);
  if (c && c.raw === raw) return c.valor as T;
  const valor = converter(raw);
  cache.set(chave, { raw, valor });
  return valor;
}

// Local aproximado ------------------------------------------------------------------------------

export function useLocal(): LocalAproximado | null {
  return useChave(CHAVE_LOCAL, (raw) => lerLocal(raw, Date.now()), null);
}

export type ErroLocal = "sem_suporte" | "negado" | "indisponivel";

/** Pede a localização ao navegador e guarda só a versão arredondada, neste aparelho. */
export function pedirLocal(): Promise<LocalAproximado> {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) return reject("sem_suporte" satisfies ErroLocal);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const l = arredondarLocal(pos.coords.latitude, pos.coords.longitude, Date.now());
        gravar(CHAVE_LOCAL, JSON.stringify(l));
        resolve(l);
      },
      (e) => reject((e.code === e.PERMISSION_DENIED ? "negado" : "indisponivel") as ErroLocal),
      { enableHighAccuracy: false, timeout: 15_000, maximumAge: 10 * 60_000 },
    );
  });
}

export function esquecerLocal() {
  gravar(CHAVE_LOCAL, null);
}

export const MENSAGEM_ERRO_LOCAL: Record<ErroLocal, string> = {
  sem_suporte: "Este navegador não informa a localização.",
  negado: "Localização bloqueada. Libere nas configurações do navegador.",
  indisponivel: "Não deu para achar sua localização agora.",
};

// Favoritos -------------------------------------------------------------------------------------

export function useFavoritos(): string[] | null {
  return useChave<string[] | null>(CHAVE_FAVORITOS, lerFavoritos, null);
}

export function salvarFavoritos(lista: string[]) {
  gravar(CHAVE_FAVORITOS, JSON.stringify(lista));
}

// App de navegação ------------------------------------------------------------------------------

export function useAppNavegacao(): AppNavegacao {
  return useChave(CHAVE_NAVEGACAO, lerAppNavegacao, "google");
}

export function salvarAppNavegacao(app: AppNavegacao) {
  gravar(CHAVE_NAVEGACAO, app);
}
