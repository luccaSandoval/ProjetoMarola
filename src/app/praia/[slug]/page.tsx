import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Destaque } from "@/components/anuncios/Destaque";
import { BotaoFavorito } from "@/components/aparelho/BotaoFavorito";
import { BotaoIr } from "@/components/aparelho/BotaoIr";
import { Distancia } from "@/components/aparelho/Distancia";
import { OndeEstacionar } from "@/components/estacionamento/OndeEstacionar";
import { Galeria } from "@/components/fotos/Galeria";
import { MeusAvisos, RegistrarVisualizacoes } from "@/components/reportes/Visualizacoes";
import { BotaoTema } from "@/components/tema/BotaoTema";
import { agitacaoDaOnda, Cena } from "@/components/ui/Cena";
import { Nota } from "@/components/ui/Nota";
import { Rodape } from "@/components/ui/Rodape";
import { SeloLotacao } from "@/components/ui/Selos";
import { lerPerfil, ORDEM_PERFIS, ROTULO_PERFIL } from "@/components/ui/SeletorPerfil";
import { Traco, type NomeTraco } from "@/components/ui/Tracos";
import { anunciosDaPraia } from "@/lib/anunciantes/da-praia";
import { descreverUV, fmtNota } from "@/lib/apresentacao";
import { descreverTempo, fmtNum } from "@/lib/clima";
import { horaDoDia, horaLocal } from "@/lib/datas";
import { type Estacionamento } from "@/lib/estacionamento";
import { extremosMare, tendenciaMare } from "@/lib/fontes/mare";
import { fmtJanela, melhorHorario } from "@/lib/melhor-horario";
import { avaliarPraia } from "@/lib/motor";
import {
  carregarDadosDoDia,
  dadosParaDia,
  entradaMotor,
  rankingDoDia,
  somarDias,
} from "@/lib/painel";
import { descreverReporte, tempoRelativo } from "@/lib/reportes";
import { ROTULOS } from "@/lib/tipos";
import { agoraNaPraia } from "@/lib/visao";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/praia/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const dados = await carregarDadosDoDia();
  const d = dados.praias.find((p) => p.praia.slug === slug);
  return { title: d ? `${d.praia.nome} hoje` : "Praia" };
}

const FONTE_LOTACAO = {
  estimativa: "Estimativa pelo dia, horário e clima.",
  misto: "Estimativa ajustada por avisos recentes de banhistas.",
  reportes: "Baseado em avisos recentes de banhistas.",
};

const AGUA = {
  propria: "própria para banho",
  impropria: "imprópria para banho",
  sem_dados: "sem boletim recente",
};

/** Cartão do grid "Agora no mar". */
function Medida({
  icone,
  rotulo,
  valor,
  detalhe,
  alerta = false,
}: {
  icone: NomeTraco;
  rotulo: string;
  valor: string;
  detalhe: string;
  alerta?: boolean;
}) {
  return (
    <div className="cartao px-3.5 py-3">
      <dt className="flex items-center gap-1.5 text-xs leading-4 text-muted dark:text-slate-400">
        <Traco nome={icone} tamanho={14} />
        {rotulo}
      </dt>
      <dd>
        <span className="titulo mt-1 block text-[22px] leading-7 font-bold">{valor}</span>
        <span
          className={`block text-xs leading-4 ${alerta ? "font-semibold text-rose-800 dark:text-rose-200" : "text-muted dark:text-slate-400"}`}
        >
          {detalhe}
        </span>
      </dd>
    </div>
  );
}

function Secao({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="cartao mt-3.5 p-4">
      <h2 className="titulo-secao text-base">{titulo}</h2>
      {children}
    </section>
  );
}

export default async function PaginaPraia({ params, searchParams }: PageProps<"/praia/[slug]">) {
  const { slug } = await params;
  const perfil = lerPerfil((await searchParams).perfil);
  const dados = await carregarDadosDoDia();
  const d = dados.praias.find((p) => p.praia.slug === slug);
  if (!d) notFound();

  const { praia } = d;
  const { estacionamentos, destaquePraia, destaqueEstac } = await anunciosDaPraia(
    praia.id,
    dados.horaReferencia,
  );
  const resultado = avaliarPraia(entradaMotor(d, perfil, dados.data), dados.pesos);
  const notas = ORDEM_PERFIS.map((p) => ({
    perfil: p,
    nota:
      p === perfil
        ? resultado.nota
        : avaliarPraia(entradaMotor(d, p, dados.data), dados.pesos).nota,
  }));
  const melhorDoDia = rankingDoDia(dados, perfil)[0]?.item.praia.id === praia.id;

  const quando = new Date();
  const a = agoraNaPraia(d, resultado.condicoes, quando);
  const agoraIso = horaLocal(quando);
  const horaAgora = horaDoDia(quando);
  const mares = extremosMare(d.horas).filter((m) => m.t >= agoraIso);
  const tendencia = tendenciaMare(d.horas, agoraIso);
  const proxima = mares[0];
  const max = Math.max(...d.lotacaoPorHora.map((h) => h.valor), 0.01);

  // Melhor janela de 2 h do que sobra de hoje; depois das 16h, a de amanhã.
  const baseHorario = { praia, perfil, pesos: dados.pesos };
  let horario = melhorHorario({ ...baseHorario, ...d, data: dados.data, desde: horaAgora });
  let horarioQuando = "hoje";
  if (!horario) {
    const amanha = somarDias(dados.data, 1);
    const dAmanha = dadosParaDia(dados, amanha).praias.find((p) => p.praia.id === praia.id);
    horario = dAmanha ? melhorHorario({ ...baseHorario, ...dAmanha, data: amanha }) : null;
    horarioQuando = "amanhã";
  }

  return (
    <>
      <main className="mx-auto w-full max-w-xl flex-1 pb-32">
        <header className="rounded-b-[28px] bg-ink px-5 pt-5 pb-6 text-sand sm:mt-4 sm:rounded-[28px] dark:bg-slate-900">
          <div className="flex h-11 items-center justify-between">
            <Link
              href={`/?perfil=${perfil}`}
              className="flex h-11 items-center gap-1 pr-2 text-[15px] font-semibold"
            >
              <Traco nome="voltar" tamanho={22} espessura={2.2} />
              Hoje
            </Link>
            <span className="flex items-center gap-2">
              <BotaoFavorito slug={praia.slug} nome={praia.nome} />
              <BotaoTema className="!h-11 !w-11 !bg-white/10 !text-sand !shadow-none" />
            </span>
          </div>
          <p className="mt-3 text-[13px] leading-[18px] text-[#9fb3bb]">
            {ROTULOS.regiao[praia.regiao]} de Ubatuba · {ROTULOS.abrigo[praia.abrigo].toLowerCase()}
            <Distancia lat={praia.lat} lng={praia.lng} antes=" · " />
          </p>
          <h1 className="mt-0.5 text-[34px] leading-10">{praia.nome}</h1>
          <div className="mt-3 flex items-center justify-between gap-3">
            <div className="flex items-baseline gap-2">
              <span className="titulo text-[46px] leading-[52px] text-foam">
                {fmtNota(resultado.nota)}
              </span>
              <span className="text-[13px] leading-[18px] text-[#c9d6db]">
                nota Marola
                <br />
                pra {ROTULO_PERFIL[perfil].nome.toLowerCase()}, agora
              </span>
            </div>
            {melhorDoDia && (
              <span className="rounded-full bg-foam px-3 py-2 text-[13px] font-bold text-ink">
                Melhor do dia
              </span>
            )}
          </div>
          <p className="mt-2 text-sm leading-5 text-[#c9d6db]">{resultado.resumo}</p>
        </header>

        <div className="px-5">
          {d.fotos.length > 0 && (
            <div className="relative mt-4 h-52 overflow-hidden rounded-2xl">
              <Cena
                semente={praia.slug}
                agitacao={agitacaoDaOnda(a.ondaM)}
                className="absolute inset-0 h-full w-full"
              />
              <Galeria fotos={d.fotos} nome={praia.nome} />
            </div>
          )}

          <nav aria-label="Nota por perfil" className="mt-4 flex gap-2">
            {notas.map((n) => (
              <Link
                key={n.perfil}
                href={`/praia/${praia.slug}?perfil=${n.perfil}`}
                aria-current={n.perfil === perfil ? "page" : undefined}
                className="chip flex-1 justify-between gap-2 pr-1"
              >
                {ROTULO_PERFIL[n.perfil].nome}
                <Nota nota={n.nota} tamanho="p" />
              </Link>
            ))}
          </nav>

          <Link
            href={`/comparar?perfil=${perfil}&a=${praia.slug}`}
            className="mt-3 flex items-center gap-1.5 text-[13px] font-semibold text-teal dark:text-foam"
          >
            <Traco nome="comparar" tamanho={16} />
            Comparar com outra praia
          </Link>

          {resultado.alertas.map((al) => (
            <p
              key={al.tipo}
              role="alert"
              className={`mt-3 rounded-2xl p-3 text-sm font-semibold ${al.tipo === "agua_impropria" ? "bg-rose-100 text-rose-800" : "bg-amber-100 text-amber-900"}`}
            >
              ⚠️ {al.texto}
            </p>
          ))}

          <h2 className="titulo-secao mt-5 text-[17px]">Agora no mar</h2>
          <dl className="mt-2.5 grid grid-cols-2 gap-2.5">
            <Medida
              icone="onda"
              rotulo="Ondas"
              valor={fmtNum(a.ondaM, 1, " m")}
              detalhe={a.ondaTendencia ?? "na arrebentação"}
            />
            <Medida
              icone="swell"
              rotulo="Swell"
              valor={a.swell.replace(" ", " · ").replace(/(\d)s$/, "$1 s")}
              detalhe={`${fmtNum(a.swellM, 1, " m")} em mar aberto`}
            />
            <Medida
              icone="vento"
              rotulo="Vento"
              valor={fmtNum(a.ventoKmh, 0, " km/h")}
              detalhe={
                [a.ventoTipo && `${a.ventoTipo} (${a.ventoDir})`, a.ventoIntensidade]
                  .filter(Boolean)
                  .join(", ") || "—"
              }
            />
            <Medida
              icone="agua"
              rotulo="Água"
              valor={fmtNum(a.aguaC, 0, " °C")}
              detalhe={
                d.aguaReportada
                  ? `${d.aguaReportada} (avisos) · ${AGUA[d.agua.status]}`
                  : AGUA[d.agua.status]
              }
              alerta={d.agua.status === "impropria"}
            />
            <Medida
              icone="sol"
              rotulo="Ar"
              valor={fmtNum(a.arC, 0, " °C")}
              detalhe={descreverUV(a.uv) ?? descreverTempo(a.codigoTempo)}
            />
            <Medida
              icone="mare"
              rotulo="Maré"
              valor={
                tendencia === "subindo" ? "Enchendo" : tendencia === "baixando" ? "Vazando" : "—"
              }
              detalhe={
                proxima
                  ? `${proxima.tipo === "alta" ? "alta" : "baixa"} às ${proxima.t.slice(11, 16)} (estim.)`
                  : "sem previsão"
              }
            />
          </dl>
          {d.previsaoEm && (
            <p className="mt-2 text-[11px] text-muted dark:text-slate-400">
              Previsão de{" "}
              {new Date(d.previsaoEm).toLocaleString("pt-BR", {
                timeZone: "America/Sao_Paulo",
                day: "numeric",
                month: "numeric",
                hour: "numeric",
                minute: "2-digit",
              })}{" "}
              · Open-Meteo
            </p>
          )}

          {horario && (
            <section
              aria-labelledby="titulo-horario"
              className="mt-3.5 flex items-start gap-3 rounded-2xl bg-teal-soft p-3.5 dark:bg-slate-800"
            >
              <Traco nome="relogio" tamanho={22} />
              <div>
                <h2 id="titulo-horario" className="titulo-secao text-base">
                  Melhor horário {horarioQuando}: {fmtJanela(horario)}
                </h2>
                <p className="mt-0.5 text-[13px] leading-[18px] text-slate-700 dark:text-slate-300">
                  {horario.motivos.join(", ").replace(/^./, (c) => c.toUpperCase())}.
                </p>
              </div>
            </section>
          )}

          <section className="cartao mt-3.5 p-3.5">
            <div className="flex h-6 items-center justify-between">
              <h2 className="titulo-secao text-base">Lotação hoje</h2>
              <SeloLotacao nivel={a.lotacao} sufixo=" agora" ponto />
            </div>
            <div
              role="img"
              aria-label={`Lotação estimada de 7h a 18h. Agora: ${a.lotacao}.`}
              className="mt-3 grid h-16 grid-cols-12 items-end gap-1.5"
            >
              {d.lotacaoPorHora.map((h) => (
                <div
                  key={h.hora}
                  className={`rounded ${h.hora === horaAgora ? "bg-ink dark:bg-foam" : "bg-teal-soft dark:bg-slate-700"}`}
                  style={{ height: `${Math.max(12, (h.valor / max) * 100)}%` }}
                />
              ))}
            </div>
            <div className="mt-1.5 grid grid-cols-12 gap-1.5 text-[11px] leading-[14px] text-muted dark:text-slate-400">
              {d.lotacaoPorHora.map((h) => (
                <span
                  key={h.hora}
                  className={`text-center whitespace-nowrap ${h.hora === horaAgora ? "font-bold text-ink dark:text-slate-100" : ""}`}
                >
                  {h.hora === horaAgora
                    ? "agora"
                    : [7, 13, 18].includes(h.hora) && Math.abs(h.hora - horaAgora) > 1
                      ? `${h.hora}h`
                      : ""}
                </span>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted dark:text-slate-400">
              {FONTE_LOTACAO[d.fonteLotacao]}
              {a.encheAs !== null &&
                a.lotacao !== "cheia" &&
                ` Deve encher por volta das ${a.encheAs}h.`}
              {dados.periodosAtivos.length > 0 &&
                ` Hoje: ${dados.periodosAtivos.map((p) => p.nome).join(", ")}.`}
            </p>
          </section>

          <Secao titulo="Avisos da galera">
            {d.reportes.length > 0 ? (
              <ul className="mt-2 flex flex-col gap-1.5 text-[13px] leading-[18px]">
                {d.reportes.slice(0, 6).map((r) => (
                  <li key={r.id} className="flex justify-between gap-2">
                    <span>{descreverReporte(r.tipo, r.valor, r.preco)}</span>
                    <span className="shrink-0 text-muted dark:text-slate-400">
                      {tempoRelativo(r.criado_em)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-[13px] text-muted dark:text-slate-400">
                Ninguém avisou nada nas últimas 2 horas. Está lá? Conte como está.
              </p>
            )}
            <RegistrarVisualizacoes ids={d.reportes.map((r) => r.id)} />
            <MeusAvisos praiaId={praia.id} />
          </Secao>

          <Secao titulo="Por que essa nota?">
            <ul className="mt-2 flex flex-col gap-2 text-sm">
              {resultado.motivos.map((mo, i) => (
                <li key={i} className="flex gap-2">
                  <span aria-hidden>
                    {mo.efeito === "positivo" ? "✅" : mo.efeito === "negativo" ? "🔻" : "•"}
                  </span>
                  <span>{mo.texto}</span>
                </li>
              ))}
            </ul>
          </Secao>

          <section className="mt-3.5">
            <OndeEstacionar
              praia={praia}
              pontos={estacionamentos as Estacionamento[]}
              lotacaoEstacionamento={d.lotacaoEstacionamento}
              reportes={d.reportes}
              dicaChegada={d.dicaChegada}
              destaque={destaqueEstac ? <Destaque anuncio={destaqueEstac} /> : undefined}
            />
          </section>

          <Secao titulo="Sobre a praia">
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
              {praia.descricao ?? "Ainda sem descrição."}
            </p>
            <p className="sobretitulo mt-4 text-muted dark:text-slate-400">Boa para</p>
            <p className="mt-1.5 flex flex-wrap gap-2">
              {praia.perfis.map((pf) => (
                <span
                  key={pf}
                  className="rounded-full bg-sand-dark px-3 py-1 text-xs font-semibold dark:bg-slate-800"
                >
                  {ROTULOS.perfil[pf]}
                </span>
              ))}
            </p>
            <p className="sobretitulo mt-4 text-muted dark:text-slate-400">Estrutura</p>
            <p className="mt-1.5 flex flex-wrap gap-2">
              {(Object.keys(praia.estrutura) as (keyof typeof praia.estrutura)[]).map((k) => (
                <span
                  key={k}
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${praia.estrutura[k] ? "bg-emerald-100 text-emerald-900" : "bg-slate-100 text-slate-400 line-through dark:bg-slate-800"}`}
                >
                  {ROTULOS.estrutura[k]}
                </span>
              ))}
            </p>
            {destaquePraia && <Destaque anuncio={destaquePraia} />}
          </Secao>
        </div>
      </main>
      <Rodape />

      <div
        className="fixed inset-x-0 bottom-0 z-[1000] border-t border-borda bg-sand/95 px-5 pt-3 backdrop-blur print:hidden dark:border-slate-800 dark:bg-slate-950/95"
        style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}
      >
        <div className="mx-auto flex max-w-xl gap-2.5">
          <BotaoIr lat={praia.lat} lng={praia.lng} className="botao min-h-[52px] flex-1" />
          <Link
            href={`/reportar?praia=${praia.slug}&perfil=${perfil}`}
            className="botao-sec min-h-[52px]"
          >
            Reportar
          </Link>
        </div>
      </div>
    </>
  );
}
