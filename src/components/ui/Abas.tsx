"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export interface Aba {
  id: string;
  rotulo: string;
  emoji?: string;
  conteudo: ReactNode;
}

/**
 * Abas com nome que também podem ser trocadas deslizando para o lado (scroll-snap).
 * A altura acompanha a aba aberta, para não sobrar espaço vazio embaixo das abas curtas.
 */
export function Abas({ abas, inicial = 0 }: { abas: Aba[]; inicial?: number }) {
  const trilho = useRef<HTMLDivElement>(null);
  const barra = useRef<HTMLDivElement>(null);
  const paineis = useRef<(HTMLElement | null)[]>([]);
  const [atual, setAtual] = useState(inicial);
  const [altura, setAltura] = useState<number | undefined>(undefined);

  // Aba ativa conforme o deslize.
  useEffect(() => {
    const el = trilho.current;
    if (!el) return;
    const aoRolar = () => setAtual(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)));
    el.addEventListener("scroll", aoRolar, { passive: true });
    return () => el.removeEventListener("scroll", aoRolar);
  }, []);

  // Altura do trilho = altura do painel ativo (e acompanha mudanças de conteúdo).
  useEffect(() => {
    const painel = paineis.current[atual];
    if (!painel) return;
    const medir = () => setAltura(painel.offsetHeight);
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(painel);
    return () => ro.disconnect();
  }, [atual]);

  // Mantém o botão da aba ativa visível na barra.
  useEffect(() => {
    const botao = barra.current?.children[atual] as HTMLElement | undefined;
    botao?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [atual]);

  const abrir = (i: number) => {
    const el = trilho.current;
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
    setAtual(i);
  };

  return (
    <div>
      <div
        ref={barra}
        role="tablist"
        aria-label="Informações da praia"
        className="sem-barra sticky top-0 z-20 -mx-4 flex gap-2 overflow-x-auto bg-[var(--fundo)]/90 px-4 py-3 backdrop-blur"
      >
        {abas.map((a, i) => (
          <button
            key={a.id}
            type="button"
            role="tab"
            id={`aba-${a.id}`}
            aria-selected={i === atual}
            aria-controls={`painel-${a.id}`}
            onClick={() => abrir(i)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold whitespace-nowrap transition ${
              i === atual
                ? "bg-oceano text-white shadow-md"
                : "bg-papel text-slate-500 hover:text-tinta dark:bg-slate-900"
            }`}
          >
            {a.emoji && <span aria-hidden>{a.emoji} </span>}
            {a.rotulo}
          </button>
        ))}
      </div>
      <div
        ref={trilho}
        className="sem-barra -mx-4 flex snap-x snap-mandatory items-start overflow-x-auto transition-[height] duration-300"
        style={{ height: altura }}
      >
        {abas.map((a, i) => (
          <section
            key={a.id}
            ref={(el) => {
              paineis.current[i] = el;
            }}
            id={`painel-${a.id}`}
            role="tabpanel"
            aria-labelledby={`aba-${a.id}`}
            className="w-full shrink-0 snap-start px-4 pt-1 pb-4"
          >
            {a.conteudo}
          </section>
        ))}
      </div>
    </div>
  );
}
