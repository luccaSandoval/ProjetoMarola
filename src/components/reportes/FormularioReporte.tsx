"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Traco } from "@/components/ui/Tracos";
import { distanciaMetros } from "@/lib/geo";
import {
  mensagemErroReporte,
  OPCOES_EXTRAS,
  OPCOES_LOTACAO,
  OPCOES_MAR,
  type OpcaoReporte,
} from "@/lib/reportes";
import { clienteComSessao } from "@/lib/supabase/sessao";

const IGNORAR_DISTANCIA = process.env.NEXT_PUBLIC_REPORTE_IGNORAR_DISTANCIA === "true";
const PONTOS: Record<string, string> = {
  vazia: "•",
  tranquila: "••",
  cheia: "•••",
  lotada: "••••",
};

type Fase =
  | { tipo: "editando" }
  | { tipo: "enviando"; texto: string }
  | { tipo: "enviado"; parcial?: string }
  | { tipo: "erro"; texto: string };

interface Props {
  praiaId: string;
  nome: string;
  lat: number;
  lng: number;
  raioM: number;
  validadeMin: number;
  temEstacionamento: boolean;
  voltar: string;
}

/** Posição só no aparelho: serve para conferir se a pessoa está na praia. Nunca é enviada. */
function conferirDistancia(lat: number, lng: number, raioM: number): Promise<string | null> {
  if (IGNORAR_DISTANCIA) return Promise.resolve(null);
  if (!("geolocation" in navigator))
    return Promise.resolve("Seu navegador não informa a localização.");
  return new Promise((ok) =>
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const d = distanciaMetros(
          { lat, lng },
          { lat: pos.coords.latitude, lng: pos.coords.longitude },
        );
        ok(
          d <= raioM
            ? null
            : `Você está a ${(d / 1000).toFixed(1).replace(".", ",")} km daqui. Só dá para avisar estando a até ${raioM} m da praia.`,
        );
      },
      () => ok("Não conseguimos sua localização (permissão negada?)."),
      { enableHighAccuracy: false, timeout: 15_000, maximumAge: 120_000 },
    ),
  );
}

function Opcao({
  ativo,
  onClick,
  children,
  className = "",
}: {
  ativo: boolean;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={ativo}
      className={`border-2 text-ink transition ${
        ativo
          ? "border-ink bg-ink font-bold text-white dark:border-foam dark:bg-foam dark:text-ink"
          : "border-borda bg-white font-semibold dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
      } ${className}`}
    >
      {children}
    </button>
  );
}

export function FormularioReporte(p: Props) {
  const router = useRouter();
  const [lotacao, setLotacao] = useState<string | null>(null);
  const [mar, setMar] = useState<string | null>(null);
  const [extras, setExtras] = useState<string[]>([]);
  const opcoesExtras = OPCOES_EXTRAS.filter(
    (o) => p.temEstacionamento || o.tipo !== "vaga_estacionamento",
  );
  const [fase, setFase] = useState<Fase>({ tipo: "editando" });

  const escolhidas: OpcaoReporte[] = [
    ...OPCOES_LOTACAO.filter((o) => o.valor === lotacao),
    ...OPCOES_MAR.filter((o) => o.valor === mar),
    // "Mexido"/"Bandeira vermelha" no mar e "Água-viva" nos extras não se repetem.
    ...opcoesExtras.filter((o) => extras.includes(o.valor) && o.valor !== mar),
  ];

  async function enviar() {
    if (escolhidas.length === 0) return;
    setFase({ tipo: "enviando", texto: "Conferindo se você está na praia…" });
    const longe = await conferirDistancia(p.lat, p.lng, p.raioM);
    if (longe) return setFase({ tipo: "erro", texto: `${longe} Sua localização não é enviada.` });

    setFase({ tipo: "enviando", texto: "Enviando…" });
    let enviados = 0;
    try {
      const sb = await clienteComSessao();
      for (const o of escolhidas) {
        const { error } = await sb.rpc("criar_reporte", {
          p_praia_id: p.praiaId,
          p_tipo: o.tipo,
          p_valor: o.valor,
          p_estacionamento_id: null,
          p_preco: null,
        });
        if (error) throw error;
        enviados++;
      }
      setFase({ tipo: "enviado" });
      router.refresh();
    } catch (e) {
      const msg = mensagemErroReporte(
        e instanceof Error ? e.message : String((e as { message?: string })?.message ?? e),
      );
      if (enviados > 0) setFase({ tipo: "enviado", parcial: msg });
      else setFase({ tipo: "erro", texto: msg });
    }
  }

  const ocupado = fase.tipo === "enviando";

  return (
    <>
      <h1 className="mt-3 text-[27px] leading-[31px]">Como está a {p.nome} agora?</h1>
      <p className="mt-2 text-sm leading-5 text-muted dark:text-slate-400">
        Seu aviso aparece pra quem está escolhendo praia nas próximas {p.validadeMin / 60} horas.
      </p>

      <h2 className="sobretitulo mt-6 font-sans text-[13px] tracking-[0.06em] text-muted dark:text-slate-400">
        Lotação
      </h2>
      <div className="mt-2.5 grid grid-cols-4 gap-2">
        {OPCOES_LOTACAO.map((o) => (
          <Opcao
            key={o.valor}
            ativo={lotacao === o.valor}
            onClick={() => setLotacao(lotacao === o.valor ? null : o.valor)}
            className="flex h-[76px] flex-col items-center justify-center gap-1.5 rounded-2xl text-[13px]"
          >
            <span
              aria-hidden
              className={`titulo text-lg leading-5 tracking-[1px] ${lotacao === o.valor ? "" : "text-teal dark:text-foam"}`}
            >
              {PONTOS[o.valor]}
            </span>
            {o.rotulo}
          </Opcao>
        ))}
      </div>

      <h2 className="sobretitulo mt-6 font-sans text-[13px] tracking-[0.06em] text-muted dark:text-slate-400">
        Mar
      </h2>
      <div className="mt-2.5 grid grid-cols-2 gap-2">
        {OPCOES_MAR.map((o) => (
          <Opcao
            key={o.valor}
            ativo={mar === o.valor}
            onClick={() => setMar(mar === o.valor ? null : o.valor)}
            className="h-[52px] rounded-[14px] text-sm"
          >
            {o.rotulo}
          </Opcao>
        ))}
      </div>

      <h2 className="sobretitulo mt-6 font-sans text-[13px] tracking-[0.06em] text-muted dark:text-slate-400">
        Mais alguma coisa?
      </h2>
      <div className="mt-2.5 flex flex-wrap gap-2">
        {opcoesExtras.map((o) => {
          const ativo = extras.includes(o.valor);
          return (
            <button
              key={o.valor}
              type="button"
              aria-pressed={ativo}
              onClick={() =>
                setExtras(ativo ? extras.filter((x) => x !== o.valor) : [...extras, o.valor])
              }
              className={`h-[38px] rounded-full border-2 px-3.5 text-[13px] ${
                ativo
                  ? "border-teal bg-emerald-100 font-bold text-teal-escuro"
                  : "border-borda bg-white font-semibold text-ink dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              }`}
            >
              {ativo && "✓ "}
              {o.rotulo}
            </button>
          );
        })}
      </div>

      {fase.tipo === "erro" && (
        <p
          role="alert"
          className="mt-5 rounded-2xl bg-rose-100 p-3 text-sm font-semibold text-rose-800"
        >
          {fase.texto}
        </p>
      )}

      <div
        className="fixed inset-x-0 bottom-[84px] z-[900] px-5 pt-3"
        style={{ marginBottom: "env(safe-area-inset-bottom)" }}
      >
        <button
          type="button"
          onClick={enviar}
          disabled={escolhidas.length === 0 || ocupado}
          className="botao mx-auto flex h-14 w-full max-w-xl text-base"
        >
          {fase.tipo === "enviando"
            ? fase.texto
            : escolhidas.length === 0
              ? "Escolha pelo menos uma opção"
              : "Enviar aviso"}
        </button>
      </div>

      {fase.tipo === "enviado" && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="enviado-titulo"
          className="fixed inset-0 z-[1100] flex items-end bg-[rgba(14,42,56,0.55)]"
        >
          <div className="mx-auto flex w-full max-w-xl flex-col items-center rounded-t-[28px] bg-white px-6 pt-7 pb-8 text-center dark:bg-slate-900">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-teal">
              <Traco nome="onda" tamanho={32} espessura={2.4} />
            </span>
            <h2 id="enviado-titulo" className="mt-4 text-2xl">
              Valeu pela marola!
            </h2>
            <p className="mt-1.5 text-sm leading-5 text-muted dark:text-slate-400">
              Seu aviso já aparece na {p.nome}.
            </p>
            {fase.parcial && (
              <p className="mt-2 text-xs text-rose-800 dark:text-rose-200">
                Parte não foi enviada: {fase.parcial}
              </p>
            )}
            <Link href={p.voltar} className="botao mt-5 w-full">
              Voltar pra Hoje
            </Link>
            <button
              type="button"
              onClick={() => {
                setLotacao(null);
                setMar(null);
                setExtras([]);
                setFase({ tipo: "editando" });
              }}
              className="mt-2 h-11 text-sm font-semibold text-teal dark:text-foam"
            >
              Avisar outra coisa
            </button>
          </div>
        </div>
      )}
    </>
  );
}
