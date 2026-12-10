"use client";

import Link from "next/link";
import { useState } from "react";
import { BotaoIr } from "@/components/aparelho/BotaoIr";
import { Distancia } from "@/components/aparelho/Distancia";
import { MapaPraias } from "@/components/mapa/Mapa";
import { SeloLotacao } from "@/components/ui/Selos";
import { Traco } from "@/components/ui/Tracos";
import { MENSAGEM_ERRO_LOCAL, pedirLocal, useLocal, type ErroLocal } from "@/lib/aparelho";
import type { NivelLotacao } from "@/lib/apresentacao";
import { estimarCarro } from "@/lib/geo";
import { filtrarPraias, LIMITE_PERTO_MIN } from "@/lib/busca";

export interface PraiaNoMapa {
  slug: string;
  nome: string;
  /** "Norte", "Centro"… (entra na busca) */
  regiao: string;
  lat: number;
  lng: number;
  nota: number;
  lotacao: NivelLotacao;
  /** "1,2 m · SE 11 s · terral 8 km/h · água 24 °C" */
  condicoes: string;
  aguaImpropria: boolean;
  reportes: { id: string; texto: string; quando: string }[];
  detalhes: string;
}

const SOMBRA = "shadow-[0_2px_8px_rgba(14,42,56,0.12)]";

/** Tela do mapa: busca, filtros rápidos, pinos por praia e um painel com a praia selecionada. */
export function TelaMapa({ praias, topo }: { praias: PraiaNoMapa[]; topo: React.ReactNode }) {
  const [slug, setSlug] = useState<string | null>(praias[0]?.slug ?? null);
  const [busca, setBusca] = useState("");
  const [vazias, setVazias] = useState(false);
  const [perto, setPerto] = useState(false);
  const [buscandoLocal, setBuscandoLocal] = useState(false);
  const [erroLocal, setErroLocal] = useState<string | null>(null);
  const local = useLocal();

  const visiveis = filtrarPraias(praias, {
    busca,
    vazias,
    minutosAte: perto && local ? (p) => estimarCarro(local, p).minutos : null,
  });
  // Se a escolhida saiu do filtro, mostra a primeira que sobrou (as praias vêm por nota).
  const sel = visiveis.find((p) => p.slug === slug) ?? visiveis[0] ?? null;

  async function alternarPerto() {
    setErroLocal(null);
    if (perto) return setPerto(false);
    if (!local) {
      setBuscandoLocal(true);
      try {
        await pedirLocal();
      } catch (e) {
        setErroLocal(MENSAGEM_ERRO_LOCAL[e as ErroLocal]);
        return;
      } finally {
        setBuscandoLocal(false);
      }
    }
    setPerto(true);
  }

  return (
    <div className="relative h-full w-full">
      <div className="absolute inset-0 z-0 [&_.leaflet-top]:!top-40">
        <MapaPraias
          praias={visiveis.map((p) => ({
            slug: p.slug,
            nome: p.nome,
            lat: p.lat,
            lng: p.lng,
            nota: p.nota,
            cheia: p.lotacao === "cheia",
          }))}
          selecionada={sel?.slug ?? null}
          aoSelecionar={setSlug}
        />
      </div>

      <div className="pointer-events-none absolute inset-x-4 top-4 z-[500] flex flex-col gap-2.5 [&>*]:pointer-events-auto">
        <label
          className={`flex h-12 items-center gap-2.5 rounded-2xl bg-white px-4 text-muted dark:bg-slate-900 dark:text-slate-400 ${SOMBRA}`}
        >
          <Traco nome="busca" tamanho={20} />
          <span className="sr-only">Buscar praia</span>
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar praia ou região"
            enterKeyHint="search"
            className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-muted dark:text-slate-100"
          />
        </label>
        <div className="sem-barra flex gap-2 overflow-x-auto rounded-full [&_.chip]:border-0 [&_.chip]:shadow-[0_2px_8px_rgba(14,42,56,0.12)]">
          {topo}
        </div>
        <div className="flex flex-wrap items-center gap-2 [&_.chip]:border-0 [&_.chip]:shadow-[0_2px_8px_rgba(14,42,56,0.12)]">
          <button
            type="button"
            aria-pressed={vazias}
            onClick={() => setVazias((v) => !v)}
            className="chip"
          >
            Vazias agora
          </button>
          <button
            type="button"
            aria-pressed={perto}
            onClick={alternarPerto}
            disabled={buscandoLocal}
            title="Usa sua localização só neste aparelho"
            className="chip"
          >
            {buscandoLocal ? "Buscando…" : `Até ${LIMITE_PERTO_MIN} min`}
          </button>
          {erroLocal && (
            <span
              role="status"
              className="rounded-full bg-white px-3 py-1 text-xs text-rose-700 dark:bg-slate-900"
            >
              {erroLocal}
            </span>
          )}
        </div>
      </div>

      {sel ? (
        <section
          aria-label={`Praia selecionada: ${sel.nome}`}
          className="absolute inset-x-3 bottom-3 z-[500] mx-auto max-w-xl rounded-3xl bg-white px-4 pt-3 pb-4 shadow-[0_-4px_24px_rgba(14,42,56,0.15)] dark:bg-slate-900"
        >
          <div
            aria-hidden
            className="mx-auto h-1 w-10 rounded-full bg-[#d6d0c3] dark:bg-slate-700"
          />
          <div className="mt-3 flex min-h-8 items-center justify-between gap-2">
            <h2 className="truncate text-[22px]">{sel.nome}</h2>
            <SeloLotacao nivel={sel.lotacao} />
          </div>
          <p className="mt-1 text-[13px] leading-5 text-muted dark:text-slate-400">
            {sel.condicoes}
            <Distancia lat={sel.lat} lng={sel.lng} antes=" · " />
          </p>
          {sel.aguaImpropria && (
            <p className="mt-1 text-[13px] font-semibold text-rose-800 dark:text-rose-200">
              ⚠️ Água imprópria para banho
            </p>
          )}
          <p className="sobretitulo mt-3 text-muted dark:text-slate-400">Avisos da galera</p>
          {sel.reportes.length > 0 ? (
            <ul className="mt-2 flex flex-col gap-1.5">
              {sel.reportes.slice(0, 3).map((r) => (
                <li key={r.id} className="flex justify-between gap-2 text-[13px] leading-[18px]">
                  <span className="truncate">{r.texto}</span>
                  <span className="shrink-0 text-muted dark:text-slate-400">{r.quando}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1.5 text-[13px] text-muted dark:text-slate-400">
              Nenhum aviso nas últimas 2 horas.
            </p>
          )}
          <div className="mt-3.5 flex gap-2.5">
            <Link href={sel.detalhes} className="botao-sec flex-1 rounded-[14px]">
              Ver detalhes
            </Link>
            <BotaoIr
              lat={sel.lat}
              lng={sel.lng}
              rotulo="Ir"
              tamanhoIcone={16}
              className="botao flex-1 rounded-[14px]"
            />
          </div>
        </section>
      ) : (
        <p
          role="status"
          className="absolute inset-x-3 bottom-3 z-[500] mx-auto max-w-xl rounded-3xl bg-white p-5 text-center text-sm text-muted shadow-[0_-4px_24px_rgba(14,42,56,0.15)] dark:bg-slate-900 dark:text-slate-400"
        >
          Nenhuma praia com esses filtros.
        </p>
      )}
    </div>
  );
}
