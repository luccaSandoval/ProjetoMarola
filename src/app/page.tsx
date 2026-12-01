import Link from "next/link";
import { ImagemSegura } from "@/components/fotos/ImagemSegura";
import { MapaPraias } from "@/components/mapa/Mapa";
import { Logo } from "@/components/ui/Carinha";
import { BotaoTema } from "@/components/tema/BotaoTema";
import { Hibisco } from "@/components/ui/Hibisco";
import { BannerOnda } from "@/components/ui/Onda";
import { Stories } from "@/components/ui/Stories";
import { agitacaoDaOnda, Cena } from "@/components/ui/Cena";
import { NavInferior } from "@/components/ui/NavInferior";
import { Nota } from "@/components/ui/Nota";
import { Rodape } from "@/components/ui/Rodape";
import { lerPerfil, ROTULO_PERFIL, SeletorPerfil } from "@/components/ui/SeletorPerfil";
import { horaDoDia, primeiraMaiuscula } from "@/lib/datas";
import { credito, miniatura } from "@/lib/fotos";
import { horariosSol } from "@/lib/fontes/sol";
import { carregarDadosDoDia, rankingDoDia } from "@/lib/painel";
import { ROTULOS } from "@/lib/tipos";

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }: PageProps<"/">) {
  const perfil = lerPerfil((await searchParams).perfil);
  const dados = await carregarDadosDoDia();
  const ranking = rankingDoDia(dados, perfil);
  const destaques = ranking.slice(0, 5);
  const sol = horariosSol(new Date(), -23.43, -45.07);
  const hoje = new Date().toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "America/Sao_Paulo",
  });
  const hora = horaDoDia();
  const saudacao = hora < 12 ? "Bom dia" : hora < 18 ? "Boa tarde" : "Boa noite";
  const temAlerta = (r: (typeof ranking)[number]) =>
    r.resultado.alertas.some((a) => a.tipo === "agua_impropria" || a.tipo === "reportado");

  return (
    <>
      <main className="mx-auto w-full max-w-xl flex-1 pt-5 pb-28">
        <header className="px-5">
          <div className="flex items-center justify-between gap-3">
            <Logo tamanho={30} />
            <span className="flex items-center gap-2">
              <span className="rounded-full bg-papel px-3 py-1.5 text-xs font-semibold text-slate-500 dark:bg-slate-900 sombra-suave">
                ☀️ {sol.nascer} – {sol.por}
              </span>
              <BotaoTema />
            </span>
          </div>
          <p className="mt-6 text-sm font-semibold text-slate-500">
            {primeiraMaiuscula(hoje)} · Ubatuba
          </p>
          <h1 className="mt-1 flex items-center gap-2 text-[2.1rem] leading-[1.1]">
            {saudacao}! <Hibisco tamanho={34} />
          </h1>
          <p className="mt-1 text-base text-slate-500">O mar está chamando. Qual praia hoje?</p>
        </header>

        <section className="mt-5" aria-label="Praias mais bem avaliadas agora">
          <Stories
            perfil={perfil}
            itens={ranking.map(({ item, resultado }) => ({
              slug: item.praia.slug,
              nome: item.praia.nome,
              nota: resultado.nota,
              ondaM: resultado.condicoes.ondaEfetivaM,
              foto: item.fotos[0],
            }))}
          />
        </section>

        <div className="mt-4 px-5">
          <SeletorPerfil atual={perfil} />
        </div>

        <section className="mt-7" aria-labelledby="destaques">
          <div className="flex items-baseline justify-between px-5">
            <h2 id="destaques" className="titulo-secao">
              Destaques para {ROTULO_PERFIL[perfil].nome.toLowerCase()}
            </h2>
            <a href="#todas" className="text-xs font-bold text-oceano">
              Ver todas
            </a>
          </div>
          <ol className="sem-barra mt-3 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4">
            {destaques.map(({ item, resultado }) => (
              <li key={item.praia.id} className="snap-start">
                <Link
                  href={`/praia/${item.praia.slug}?perfil=${perfil}`}
                  className="relative block h-80 w-56 overflow-hidden rounded-[2rem] sombra-suave"
                >
                  <Cena
                    semente={item.praia.slug}
                    agitacao={agitacaoDaOnda(resultado.condicoes.ondaEfetivaM)}
                    aviso={item.agua.status === "impropria"}
                    className="absolute inset-0 h-full w-full"
                  />
                  {item.fotos[0] && (
                    <ImagemSegura
                      src={miniatura(item.fotos[0].url, 500)}
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover"
                      loading="lazy"
                      extras={
                        <span className="absolute top-3 left-3 max-w-[55%] truncate rounded-full bg-black/45 px-2 py-0.5 text-[9px] text-white">
                          📷 {credito(item.fotos[0])}
                        </span>
                      }
                    />
                  )}
                  <span className="absolute top-3 right-3">
                    <Nota nota={resultado.nota} />
                  </span>
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#12343b]/85 via-[#12343b]/35 to-transparent p-4 pt-14 text-white">
                    <span className="block text-xl leading-tight font-extrabold">
                      {item.praia.nome}
                    </span>
                    <span className="mt-0.5 block text-xs text-white/80">
                      📍 {ROTULOS.regiao[item.praia.regiao]}
                    </span>
                    <span className="mt-1.5 line-clamp-2 block text-xs text-white/90">
                      {resultado.resumo}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>

        <section id="mapa" className="mt-3 scroll-mt-4 px-5" aria-label="Mapa das praias">
          <div className="overflow-hidden rounded-[2rem] sombra-suave">
            <MapaPraias
              perfil={perfil}
              praias={ranking.map(({ item, resultado }) => ({
                slug: item.praia.slug,
                nome: item.praia.nome,
                lat: item.praia.lat,
                lng: item.praia.lng,
                nota: resultado.nota,
              }))}
            />
          </div>
        </section>

        <section id="todas" className="mt-8 scroll-mt-4 px-5" aria-labelledby="todas-titulo">
          <h2 id="todas-titulo" className="titulo-secao">
            Todas as praias
          </h2>
          <ol className="mt-3 flex flex-col gap-3">
            {ranking.map((r, i) => (
              <li key={r.item.praia.id}>
                <Link
                  href={`/praia/${r.item.praia.slug}?perfil=${perfil}`}
                  className="cartao-link flex items-center gap-3 p-2.5 pr-3"
                >
                  <span
                    className="relative h-[4.5rem] w-[4.5rem] shrink-0 overflow-hidden rounded-2xl"
                    title={r.item.fotos[0] ? credito(r.item.fotos[0]) : undefined}
                  >
                    <Cena
                      semente={r.item.praia.slug}
                      agitacao={agitacaoDaOnda(r.resultado.condicoes.ondaEfetivaM)}
                      aviso={r.item.agua.status === "impropria"}
                      className="absolute inset-0 h-full w-full"
                    />
                    {r.item.fotos[0] && (
                      <ImagemSegura
                        src={miniatura(r.item.fotos[0].url, 250)}
                        alt={`Foto da praia ${r.item.praia.nome} (${credito(r.item.fotos[0])})`}
                        className="absolute inset-0 h-full w-full object-cover"
                        loading="lazy"
                      />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-extrabold leading-snug">
                      <span className="text-slate-400">{i + 1}.</span> {r.item.praia.nome}
                    </span>
                    <span className="line-clamp-2 block text-xs text-slate-500">
                      {r.resultado.resumo}
                    </span>
                    {temAlerta(r) && (
                      <span className="mt-1 inline-block rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-bold text-rose-800">
                        ⚠️{" "}
                        {r.item.agua.status === "impropria"
                          ? "Água imprópria"
                          : "Alerta de banhistas"}
                      </span>
                    )}
                  </span>
                  <Nota nota={r.resultado.nota} />
                </Link>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-[11px] text-slate-400">
            Fotos: Wikimedia Commons, com licenças livres. Autor e licença de cada foto na página da
            praia (ou passando o mouse na miniatura).
          </p>
          <BannerOnda />
          {ranking.length === 0 && (
            <p className="mt-4 text-sm text-slate-500">Nenhuma praia cadastrada ainda.</p>
          )}
        </section>
      </main>
      <Rodape />
      <NavInferior ativo="inicio" perfil={perfil} />
    </>
  );
}
