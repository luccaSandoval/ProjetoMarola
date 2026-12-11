import { ContarVisualizacao } from "@/components/anuncios/ContarVisualizacao";
import { destinoAnuncio, ROTULO_CATEGORIA, type Anunciante } from "@/lib/anunciantes";

/** Card "Destaque" discreto, sempre identificado como patrocinado. */
export function Destaque({ anuncio }: { anuncio: Anunciante }) {
  const temDestino = destinoAnuncio(anuncio) !== null;
  const conteudo = (
    <>
      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
        Patrocinado · {ROTULO_CATEGORIA[anuncio.categoria]}
      </p>
      <div className="mt-1 flex gap-3">
        {anuncio.imagem_url && (
          // eslint-disable-next-line @next/next/no-img-element -- URL externa livre cadastrada pelo admin
          <img
            src={anuncio.imagem_url}
            alt=""
            className="h-14 w-14 shrink-0 rounded-lg object-cover"
            loading="lazy"
          />
        )}
        <div className="min-w-0">
          <p className="font-semibold">{anuncio.titulo}</p>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {anuncio.nome}
            {anuncio.texto && ` · ${anuncio.texto}`}
          </p>
          {temDestino && (
            <p className="mt-1 text-sm font-bold underline decoration-blush decoration-2">
              Saiba mais →
            </p>
          )}
        </div>
      </div>
    </>
  );
  const classe =
    "mt-4 block rounded-2xl border-2 border-dashed border-slate-400 bg-white p-3 dark:bg-slate-900";
  return (
    <aside aria-label="Conteúdo patrocinado">
      <ContarVisualizacao id={anuncio.id} />
      {temDestino ? (
        <a
          href={`/api/anuncio/${anuncio.id}`}
          target="_blank"
          rel="noopener sponsored"
          className={`${classe} hover:border-tinta`}
        >
          {conteudo}
        </a>
      ) : (
        <div className={classe}>{conteudo}</div>
      )}
    </aside>
  );
}
