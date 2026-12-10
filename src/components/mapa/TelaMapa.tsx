"use client";

import Link from "next/link";
import { useState } from "react";
import { MapaPraias } from "@/components/mapa/Mapa";
import { SeloLotacao } from "@/components/ui/Selos";
import { Traco } from "@/components/ui/Tracos";
import type { NivelLotacao } from "@/lib/apresentacao";

export interface PraiaNoMapa {
  slug: string;
  nome: string;
  lat: number;
  lng: number;
  nota: number;
  lotacao: NivelLotacao;
  /** "1,2 m · SE 11 s · terral 8 km/h · água 24 °C" */
  condicoes: string;
  aguaImpropria: boolean;
  reportes: { id: string; texto: string; quando: string }[];
  detalhes: string;
  ir: string;
}

/** Tela do mapa: pinos por praia e um painel inferior com a praia selecionada. */
export function TelaMapa({ praias, topo }: { praias: PraiaNoMapa[]; topo: React.ReactNode }) {
  const [slug, setSlug] = useState<string | null>(praias[0]?.slug ?? null);
  const sel = praias.find((p) => p.slug === slug) ?? null;

  return (
    <div className="relative h-full w-full">
      <div className="absolute inset-0 z-0 [&_.leaflet-top]:!top-14">
        <MapaPraias
          praias={praias.map((p) => ({
            slug: p.slug,
            nome: p.nome,
            lat: p.lat,
            lng: p.lng,
            nota: p.nota,
            cheia: p.lotacao === "cheia",
          }))}
          selecionada={slug}
          aoSelecionar={setSlug}
        />
      </div>

      <div className="pointer-events-none absolute inset-x-4 top-5 z-[500] [&>*]:pointer-events-auto">
        {topo}
      </div>

      {sel && (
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
            <a
              href={sel.ir}
              target="_blank"
              rel="noreferrer"
              className="botao flex-1 rounded-[14px]"
            >
              <Traco nome="ir" tamanho={16} />
              Ir
            </a>
          </div>
        </section>
      )}
    </div>
  );
}
