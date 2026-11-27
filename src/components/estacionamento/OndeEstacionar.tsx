import { MapaEstacionamentos } from "@/components/mapa/Mapa";
import { BlocoReporte } from "@/components/reportes/BlocoReporte";
import { CONFIG_LOTACAO } from "@/config/lotacao";
import {
  linksComoChegar,
  minutosCaminhando,
  ROTULO_TIPO,
  ROTULO_VAGA,
  situacaoPonto,
  type Estacionamento,
} from "@/lib/estacionamento";
import type { ReportePublico } from "@/lib/painel";
import { OPCOES_VAGA, type OpcaoReporte } from "@/lib/reportes";

const OPCOES_PRECO: OpcaoReporte[] = [
  { tipo: "preco_estacionamento", valor: "flanelinha", rotulo: "Flanelinha cobrando", emoji: "🧍" },
  {
    tipo: "preco_estacionamento",
    valor: "particular",
    rotulo: "Estacionamento cobrando",
    emoji: "🅿️",
  },
];

const fmtReal = (v: number) => `R$ ${v.toFixed(2).replace(".", ",").replace(",00", "")}`;

interface Props {
  praia: { id: string; nome: string; lat: number; lng: number };
  pontos: Estacionamento[];
  lotacaoEstacionamento: number;
  reportes: ReportePublico[];
  dicaChegada?: string;
  /** Slot para o destaque patrocinado de estacionamento (etapa de anunciantes). */
  destaque?: React.ReactNode;
}

export function OndeEstacionar({
  praia,
  pontos,
  lotacaoEstacionamento,
  reportes,
  dicaChegada,
  destaque,
}: Props) {
  const situacoes = pontos.map((p) => ({
    p,
    s: situacaoPonto(lotacaoEstacionamento, p.id, reportes),
  }));
  const ordenados = situacoes.sort(
    (a, b) => (a.p.distancia_areia_m ?? 9999) - (b.p.distancia_areia_m ?? 9999),
  );

  return (
    <section className="mt-6" id="estacionar">
      <h2 className="font-semibold">Onde estacionar</h2>
      {dicaChegada && (
        <p className="mt-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-100">
          🕘 {dicaChegada}
        </p>
      )}
      {destaque}
      {pontos.length === 0 ? (
        <p className="mt-2 text-sm text-slate-500">
          Ainda não temos pontos de estacionamento cadastrados para esta praia.
        </p>
      ) : (
        <>
          <div className="mt-3">
            <MapaEstacionamentos
              praia={praia}
              pontos={ordenados.map(({ p, s }) => ({
                id: p.id,
                nome: p.nome ?? ROTULO_TIPO[p.tipo],
                lat: p.lat,
                lng: p.lng,
                nivel: s.nivel,
              }))}
            />
          </div>
          <ol className="mt-3 flex flex-col gap-3">
            {ordenados.map(({ p, s }, i) => {
              const links = linksComoChegar(p.lat, p.lng);
              const min = minutosCaminhando(p.distancia_areia_m);
              const preco =
                s.precoReportado ?? (p.preco_medio !== null ? Number(p.preco_medio) : null);
              return (
                <li
                  key={p.id}
                  className="rounded-xl border border-slate-200 p-3 dark:border-slate-800"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold">
                        <span className="text-slate-400">P{i + 1}</span>{" "}
                        {p.nome ?? ROTULO_TIPO[p.tipo]}
                      </p>
                      <p className="text-xs text-slate-500">
                        {ROTULO_TIPO[p.tipo]}
                        {min !== null && ` · ~${min} min a pé`}
                        {p.capacidade_aprox !== null && ` · ~${p.capacidade_aprox} vagas`}
                        {p.horario && ` · ${p.horario}`}
                      </p>
                      <p className="text-xs text-slate-500">
                        {preco !== null
                          ? `${fmtReal(preco)}${s.precoReportado !== null ? " (reportado hoje)" : " (média)"}`
                          : p.tipo === "rua_gratuito"
                            ? "Gratuito (pode ter flanelinha)"
                            : "Preço não informado"}
                        {p.sombra && " · sombra"}
                        {p.seguranca && " · segurança"}
                        {p.status_validacao === "a_validar" && " · dados a confirmar"}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-1 text-xs font-semibold ${ROTULO_VAGA[s.nivel].classe}`}
                    >
                      {ROTULO_VAGA[s.nivel].texto}
                      {!s.porReportes && "*"}
                    </span>
                  </div>
                  <div className="mt-2 flex gap-2 text-sm">
                    <a
                      href={links.googleMaps}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-full border px-3 py-1 hover:border-cyan-700"
                    >
                      Google Maps
                    </a>
                    <a
                      href={links.waze}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-full border px-3 py-1 hover:border-cyan-700"
                    >
                      Waze
                    </a>
                  </div>
                  <details className="mt-2 text-sm">
                    <summary className="cursor-pointer text-cyan-800 dark:text-cyan-400">
                      Estou aqui: avisar vaga ou preço
                    </summary>
                    <div className="mt-2 flex flex-col gap-3">
                      <BlocoReporte
                        praiaId={praia.id}
                        estacionamentoId={p.id}
                        lat={p.lat}
                        lng={p.lng}
                        raioM={CONFIG_LOTACAO.reportes.raioReporteM}
                        rotuloBotao="Avisar vagas"
                        grupos={[{ titulo: "Como está?", opcoes: OPCOES_VAGA }]}
                      />
                      <BlocoReporte
                        praiaId={praia.id}
                        estacionamentoId={p.id}
                        lat={p.lat}
                        lng={p.lng}
                        raioM={CONFIG_LOTACAO.reportes.raioReporteM}
                        rotuloBotao="Avisar quanto estão cobrando"
                        comPreco
                        grupos={[{ titulo: "Quem está cobrando?", opcoes: OPCOES_PRECO }]}
                      />
                    </div>
                  </details>
                </li>
              );
            })}
          </ol>
          <p className="mt-2 text-xs text-slate-500">
            * Estimativa (sem aviso recente para este ponto).
          </p>
        </>
      )}
    </section>
  );
}
