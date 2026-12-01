"use client";

import { useSyncExternalStore } from "react";
import { CHAVE_TEMA, proximoTema, type Tema } from "@/lib/tema";

function temaAtual(): Tema {
  return document.documentElement.dataset.tema === "escuro" ? "escuro" : "claro";
}

/** Observa o data-tema do <html> e, sem escolha salva, acompanha a mudança do sistema. */
function assinar(avisar: () => void) {
  const obs = new MutationObserver(avisar);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-tema"] });
  const mq = matchMedia("(prefers-color-scheme: dark)");
  const aoMudarSistema = (e: MediaQueryListEvent) => {
    let salvo: string | null = null;
    try {
      salvo = localStorage.getItem(CHAVE_TEMA);
    } catch {}
    if (!salvo) document.documentElement.dataset.tema = e.matches ? "escuro" : "claro";
  };
  mq.addEventListener("change", aoMudarSistema);
  return () => {
    obs.disconnect();
    mq.removeEventListener("change", aoMudarSistema);
  };
}

/** Botão que alterna entre o modo claro e o escuro e lembra a escolha. */
export function BotaoTema({ className = "" }: { className?: string }) {
  const tema = useSyncExternalStore<Tema | null>(assinar, temaAtual, () => null);

  function alternar() {
    const novo = proximoTema(temaAtual());
    document.documentElement.dataset.tema = novo;
    try {
      localStorage.setItem(CHAVE_TEMA, novo);
    } catch {}
  }

  const escuro = tema === "escuro";
  const rotulo = escuro ? "Mudar para o modo claro" : "Mudar para o modo escuro";
  return (
    <button
      type="button"
      onClick={alternar}
      aria-label={rotulo}
      title={rotulo}
      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-papel text-tinta sombra-suave dark:bg-slate-900 dark:text-amber-500 ${className}`}
    >
      {escuro ? (
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
          <circle cx="12" cy="12" r="4.5" fill="currentColor" />
          <g stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8" />
          </g>
        </svg>
      ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" fill="currentColor" />
        </svg>
      )}
    </button>
  );
}
