import Link from "next/link";
import { MarcaFavorita } from "@/components/aparelho/BotaoFavorito";
import { BotaoLocal } from "@/components/aparelho/BotaoLocal";
import { HoraDeSair } from "@/components/aparelho/HoraDeSair";
import { Distancia } from "@/components/aparelho/Distancia";
import { ImagemSegura } from "@/components/fotos/ImagemSegura";
import { BotaoTema } from "@/components/tema/BotaoTema";
import { Logo } from "@/components/ui/Carinha";
import { agitacaoDaOnda, Cena } from "@/components/ui/Cena";
import { NavInferior } from "@/components/ui/NavInferior";
import { Nota } from "@/components/ui/Nota";
import { Rodape } from "@/components/ui/Rodape";
import { COR_PONTO_LOTACAO, SeloLotacao } from "@/components/ui/Selos";
import { lerPerfil, SeletorPerfil } from "@/components/ui/SeletorPerfil";
import { descreverUV, ROTULO_LOTACAO } from "@/lib/apresentacao";
import { climaDaCidade, fmtNum } from "@/lib/clima";
import { horaLocal, primeiraMaiuscula } from "@/lib/datas";
import { credito, miniatura } from "@/lib/fotos";
import { carregarDadosDoDia, dadosParaDia, diasComPrevisao, rankingDoDia } from "@/lib/painel";
import { diasParaEscolher, quandoPorExtenso } from "@/lib/dias";
import { ceuNoPorDoSol, fmtHora, porDoSol, praiasPorDoSol, ROTULO_VISTA } from "@/lib/por-do-sol";
import { ROTULOS } from "@/lib/tipos";
import { agoraNaPraia, ROTULO_VENTO } from "@/lib/visao";

export const dynamic = "force-dynamic";

function Metrica({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="rounded-xl bg-white/[0.08] px-2 py-2.5">
      <div className="text-[11px] leading-[14px] text-[#9fb3bb]">{rotulo}</div>
      <div className="mt-1 truncate text-[13px] leading-5 font-bold">{valor}</div>
    </div>
  );
}

export default async function Home({ searchParams }: PageProps<"/">) {
  const params = await searchParams;
  const perfil = lerPerfil(params.perfil);
  const dadosHoje = await carregarDadosDoDia();
  const opcoesDia = diasParaEscolher(dadosHoje.data, diasComPrevisao(dadosHoje));
  // Dia escolhido (só entre os oferecidos); sem escolha, hoje.
  const diaSel = opcoesDia.find((o) => o.data === params.dia)?.data ?? dadosHoje.data;
  const futuro = diaSel !== dadosHoje.data;
  const dados = dadosParaDia(dadosHoje, diaSel);
  const quandoTexto = quandoPorExtenso(dadosHoje.data, diaSel);
  const ranking = rankingDoDia(dados, perfil);
  const [melhor, ...outras] = ranking;
  const agora = new Date();
  // Em outro dia, as condições "de agora" são as das 11h daquele dia.
  const quando = futuro ? new Date(`${diaSel}T11:00:00-03:00`) : agora;
  const extraDia = futuro ? `&dia=${diaSel}` : "";
  const dia = quando.toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "America/Sao_Paulo",
  });
  const hora = agora.toLocaleTimeString("pt-BR", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/Sao_Paulo",
  });
  // "quinta-feira, 10 de dezembro" → "Quinta, 10 de dezembro"
  const data = primeiraMaiuscula(dia.replace("-feira", ""));
  const linkPraia = (slug: string) => `/praia/${slug}?perfil=${perfil}`;

  const clima = climaDaCidade(
    dados.praias.map((p) => p.horas),
    futuro ? `${diaSel}T13:00` : horaLocal(agora),
    { chuvaDoDia: futuro },
  );
  const m = melhor ? agoraNaPraia(melhor.item, melhor.resultado.condicoes, quando) : null;
  const fotoMelhor = melhor?.item.fotos[0];

  // Pôr do sol do dia escolhido (some depois que o sol já se pôs hoje).
  const sol = porDoSol(diaSel, -23.43, -45.07);
  const vistas = praiasPorDoSol(
    dados.praias.map((d) => d.praia),
    sol.azimute,
  ).slice(0, 3);
  const praiaPorSlug = new Map(dados.praias.map((d) => [d.praia.slug, d]));
  const ceu = vistas[0]
    ? ceuNoPorDoSol(praiaPorSlug.get(vistas[0].slug)?.horas ?? [], sol.quando)
    : null;
  const mostrarPorDoSol = vistas.length > 0 && (futuro || sol.quando.getTime() > agora.getTime());

  return (
    <>
      <main className="mx-auto w-full max-w-xl flex-1 px-5 pt-5 pb-28">
        <header className="flex h-11 items-center justify-between gap-3">
          <Logo tamanho={26} />
          <span className="flex items-center gap-2">
            <BotaoLocal />
            <BotaoTema />
          </span>
        </header>

        <p className="mt-5 text-[13px] leading-[18px] text-muted dark:text-slate-400">
          {futuro ? `${data} · previsão` : `${data} · ${hora}`}
        </p>
        <h1 className="mt-1 text-[32px] leading-[34px]">Pra onde {quandoTexto}?</h1>

        {opcoesDia.length > 1 && (
          <nav aria-label="Dia" className="sem-barra mt-3 flex gap-2 overflow-x-auto">
            {opcoesDia.map((o) => (
              <Link
                key={o.data}
                href={`/?perfil=${perfil}${o.data === dadosHoje.data ? "" : `&dia=${o.data}`}`}
                aria-current={o.data === diaSel ? "page" : undefined}
                className="chip shrink-0"
              >
                {o.rotulo}
              </Link>
            ))}
          </nav>
        )}

        {clima && (
          <section
            aria-label={
              futuro ? `Previsão do tempo ${quandoTexto} em Ubatuba` : "Clima agora em Ubatuba"
            }
            className="cartao mt-4 flex items-center gap-3 px-4 py-3"
          >
            <span aria-hidden className="text-[32px] leading-none">
              {clima.emoji}
            </span>
            <div className="min-w-0 flex-1">
              <p className="flex items-baseline gap-2">
                <span className="titulo text-[26px] leading-8">{fmtNum(clima.tempC, 0, "°")}</span>
                <span className="truncate text-sm font-semibold">{clima.descricao}</span>
              </p>
              <p className="text-xs leading-[18px] text-muted dark:text-slate-400">
                {[
                  clima.maxC !== null &&
                    clima.minC !== null &&
                    `Máx ${fmtNum(clima.maxC, 0, "°")} · mín ${fmtNum(clima.minC, 0, "°")}`,
                  clima.chuvaProb !== null && `chuva ${Math.round(clima.chuvaProb)}%`,
                  descreverUV(clima.uv),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
          </section>
        )}

        <div className="mt-4">
          <SeletorPerfil atual={perfil} extra={extraDia} />
        </div>

        {melhor && m && (
          <Link
            href={linkPraia(melhor.item.praia.slug)}
            className="mt-5 block overflow-hidden rounded-3xl bg-ink text-sand dark:bg-slate-900 dark:ring-1 dark:ring-slate-700"
          >
            <div className="relative h-36 overflow-hidden">
              <Cena
                semente={melhor.item.praia.slug}
                agitacao={agitacaoDaOnda(m.ondaM)}
                aviso={melhor.item.agua.status === "impropria"}
                className="absolute inset-0 h-full w-full"
              />
              {fotoMelhor && (
                <ImagemSegura
                  src={miniatura(fotoMelhor.url, 960)}
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover"
                  extras={
                    <span className="absolute right-3 bottom-2 max-w-[60%] truncate rounded-full bg-black/45 px-2 py-0.5 text-[9px] text-white">
                      📷 {credito(fotoMelhor)}
                    </span>
                  }
                />
              )}
            </div>
            <div className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="sobretitulo block text-foam">
                    {futuro ? `Melhor pra você ${quandoTexto}` : "Melhor pra você agora"}
                  </span>
                  <span className="titulo block truncate text-[28px] leading-[34px]">
                    {melhor.item.praia.nome}
                  </span>
                </div>
                <Nota nota={melhor.resultado.nota} tamanho="g" sobreEscuro />
              </div>
              <p className="mt-1.5 text-sm leading-5 text-[#c9d6db]">
                {melhor.resultado.resumo} {ROTULOS.regiao[melhor.item.praia.regiao]} de Ubatuba.
                <Distancia
                  lat={melhor.item.praia.lat}
                  lng={melhor.item.praia.lng}
                  antes=" "
                  depois=" de carro."
                />
              </p>
              <div className="mt-4 grid grid-cols-4 gap-2">
                <Metrica rotulo="Onda (m)" valor={fmtNum(m.ondaM, 1)} />
                <Metrica rotulo="Swell" valor={m.swell} />
                <Metrica
                  rotulo="Vento"
                  valor={m.ventoTipo ? ROTULO_VENTO[m.ventoTipo] : fmtNum(m.ventoKmh, 0, " km/h")}
                />
                <Metrica rotulo="Água" valor={fmtNum(m.aguaC, 0, " °C")} />
              </div>
              <div className="mt-3 flex items-center gap-2 text-[13px] leading-5 text-[#e6edef]">
                <span
                  aria-hidden
                  className={`h-2 w-2 rounded-full ${COR_PONTO_LOTACAO[m.lotacao]}`}
                />
                {futuro ? "Lotação prevista" : "Lotação"} {ROTULO_LOTACAO[m.lotacao].toLowerCase()}
                {!futuro &&
                  m.encheAs !== null &&
                  m.lotacao !== "cheia" &&
                  ` · enche depois das ${m.encheAs}h`}
              </div>
              {melhor.item.agua.status === "impropria" && (
                <p className="mt-2 text-[13px] font-semibold text-[#f9d9d0]">
                  ⚠️ Água imprópria para banho (CETESB)
                </p>
              )}
            </div>
          </Link>
        )}

        {mostrarPorDoSol && (
          <section aria-labelledby="titulo-por-do-sol" className="cartao mt-4 p-4">
            <div className="flex items-baseline justify-between gap-2">
              <h2 id="titulo-por-do-sol" className="titulo-secao text-[17px]">
                🌅 Pôr do sol às {fmtHora(sol.quando)}
              </h2>
              {ceu && (
                <span className="text-right text-xs text-muted dark:text-slate-400">{ceu}</span>
              )}
            </div>
            <ul className="mt-2 flex flex-col divide-y divide-borda dark:divide-slate-800">
              {vistas.map((v) => {
                const d = praiaPorSlug.get(v.slug)!;
                return (
                  <li key={v.slug}>
                    <Link
                      href={linkPraia(v.slug)}
                      className="flex items-center justify-between gap-3 py-2.5"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-[15px] font-semibold">{v.nome}</span>
                        <span className="block text-xs text-muted dark:text-slate-400">
                          {ROTULO_VISTA[v.vista]}
                        </span>
                      </span>
                      <HoraDeSair
                        lat={d.praia.lat}
                        lng={d.praia.lng}
                        porIso={sol.quando.toISOString()}
                        agoraIso={agora.toISOString()}
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
            <p className="mt-1 text-[11px] leading-4 text-muted dark:text-slate-400">
              Pela direção de cada praia; morros e ilhas na frente podem esconder o sol. Chegue uns
              15 minutos antes.
            </p>
          </section>
        )}

        <div className="mt-6 flex items-center justify-between">
          <h2 className="titulo-secao">Outras praias</h2>
          <span className="flex gap-4">
            <Link
              href={`/comparar?perfil=${perfil}`}
              className="text-[13px] font-semibold text-teal dark:text-foam"
            >
              Comparar
            </Link>
            <Link
              href={`/mapa?perfil=${perfil}`}
              className="text-[13px] font-semibold text-teal dark:text-foam"
            >
              Ver no mapa
            </Link>
          </span>
        </div>

        <ol className="mt-2.5 flex flex-col gap-2">
          {outras.map(({ item, resultado }) => {
            const a = agoraNaPraia(item, resultado.condicoes, quando);
            const foto = item.fotos[0];
            return (
              <li key={item.praia.id}>
                <Link
                  href={linkPraia(item.praia.slug)}
                  className="cartao-link flex items-center gap-3 p-2.5 pr-3.5"
                >
                  <span
                    className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl"
                    title={foto ? credito(foto) : undefined}
                  >
                    <Cena
                      semente={item.praia.slug}
                      agitacao={agitacaoDaOnda(a.ondaM)}
                      aviso={item.agua.status === "impropria"}
                      className="absolute inset-0 h-full w-full"
                    />
                    {foto && (
                      <ImagemSegura
                        src={miniatura(foto.url, 250)}
                        alt={`Foto da praia ${item.praia.nome} (${credito(foto)})`}
                        className="absolute inset-0 h-full w-full object-cover"
                        loading="lazy"
                      />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] leading-5 font-semibold">
                      {item.praia.nome}
                      <MarcaFavorita slug={item.praia.slug} />
                    </span>
                    <span className="block truncate text-xs leading-[18px] text-muted dark:text-slate-400">
                      Onda {fmtNum(a.ondaM, 1, " m")} · Água {fmtNum(a.aguaC, 0, " °C")}
                      <Distancia lat={item.praia.lat} lng={item.praia.lng} antes=" · " soKm />
                    </span>
                    <span className="mt-1 flex flex-wrap items-center gap-1.5">
                      <SeloLotacao nivel={a.lotacao} />
                      {item.agua.status === "impropria" && (
                        <span className="rounded-full bg-rose-100 px-2.5 py-1 text-xs font-semibold text-rose-800">
                          Água imprópria
                        </span>
                      )}
                    </span>
                  </span>
                  <Nota nota={resultado.nota} />
                </Link>
              </li>
            );
          })}
        </ol>
        {ranking.length === 0 && (
          <p className="mt-4 text-sm text-muted">Nenhuma praia cadastrada ainda.</p>
        )}
        <p className="mt-3 text-[11px] text-slate-400">
          Fotos: Wikimedia Commons, com licenças livres. Autor e licença de cada foto na página da
          praia.
        </p>
      </main>
      <Rodape />
      <NavInferior ativo="hoje" perfil={perfil} />
    </>
  );
}
