import type { Metadata } from "next";
import Link from "next/link";
import { AcaoLocal, EscolhaNavegacao, ListaFavoritas } from "@/components/aparelho/Preferencias";
import { BotaoTema } from "@/components/tema/BotaoTema";
import { Logo } from "@/components/ui/Carinha";
import { NavInferior } from "@/components/ui/NavInferior";
import { Rodape } from "@/components/ui/Rodape";
import { carregarDadosDoDia } from "@/lib/painel";
import { ROTULOS } from "@/lib/tipos";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Perfil" };

function Linha({ titulo, texto, acao }: { titulo: string; texto: string; acao: React.ReactNode }) {
  return (
    <div className="cartao flex items-center justify-between gap-3 p-4">
      <div className="min-w-0">
        <p className="text-[15px] font-semibold">{titulo}</p>
        <p className="text-xs leading-[18px] text-muted dark:text-slate-400">{texto}</p>
      </div>
      {acao}
    </div>
  );
}

export default async function PaginaPerfil() {
  const dados = await carregarDadosDoDia();
  const praias = dados.praias
    .map(({ praia }) => ({
      slug: praia.slug,
      nome: praia.nome,
      regiao: `${ROTULOS.regiao[praia.regiao]} de Ubatuba`,
      lat: praia.lat,
      lng: praia.lng,
    }))
    .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
  return (
    <>
      <main className="mx-auto w-full max-w-xl flex-1 px-5 pt-5 pb-28">
        <div className="flex h-11 items-center">
          <Logo tamanho={26} />
        </div>
        <h1 className="mt-5 text-[32px] leading-[34px]">Perfil</h1>
        <p className="mt-1 text-sm text-muted dark:text-slate-400">
          O Marola não pede cadastro. Suas preferências ficam só neste aparelho.
        </p>

        <h2 className="titulo-secao mt-6">Praias favoritas</h2>
        <div className="mt-2.5">
          <ListaFavoritas praias={praias} />
        </div>

        <h2 className="titulo-secao mt-6">Preferências</h2>
        <div className="mt-2.5 flex flex-col gap-2">
          <Linha
            titulo="Distância e tempo de carro"
            texto="Usa sua localização aproximada (~1 km), guardada só neste aparelho por 6 horas."
            acao={<AcaoLocal />}
          />
          <section className="cartao p-4">
            <p className="text-[15px] font-semibold">Abrir rotas no</p>
            <p className="text-xs leading-[18px] text-muted dark:text-slate-400">
              App usado no botão &quot;Ir agora&quot;.
            </p>
            <EscolhaNavegacao />
          </section>
          <Linha
            titulo="Aparência"
            texto="Modo claro ou escuro. Sem escolha, segue o sistema."
            acao={<BotaoTema />}
          />
          <Linha
            titulo="Boletim do dia"
            texto="Cartão para Instagram e texto pronto para WhatsApp."
            acao={
              <Link href="/boletim" className="botao-sec min-h-10 rounded-xl px-4 text-sm">
                Abrir
              </Link>
            }
          />
        </div>

        <section className="cartao mt-5 p-4 text-sm leading-5">
          <h2 className="titulo-secao text-base">Como a nota funciona</h2>
          <p className="mt-1.5 text-slate-600 dark:text-slate-300">
            A nota (0 a 10) combina mar, vento, chuva, qualidade da água e lotação, com pesos
            diferentes para Família, Surf, Sossego e Snorkel. Na página de cada praia você vê os
            motivos.
          </p>
          <h2 className="titulo-secao mt-4 text-base">Privacidade</h2>
          <p className="mt-1.5 text-slate-600 dark:text-slate-300">
            Para avisar como está a praia, conferimos no seu aparelho se você está perto dela. A
            distância e o tempo de carro também são calculados no aparelho. Sua localização nunca é
            enviada; os avisos são anônimos e somem em 2 horas. Favoritas e preferências ficam só
            neste navegador.
          </p>
        </section>
      </main>
      <Rodape />
      <NavInferior ativo="perfil" />
    </>
  );
}
