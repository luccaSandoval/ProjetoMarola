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
            <p className="mt-1 text-sm font-medium text-cyan-800 dark:text-cyan-400">
              Saiba mais →
            </p>
          )}
        </div>
      </div>
    </>
  );
  const classe =
    "mt-3 block rounded-xl border border-dashed border-slate-300 bg-white/60 p-3 dark:border-slate-700 dark:bg-slate-900/60";
  return (
    <aside aria-label="Conteúdo patrocinado">
      <ContarVisualizacao id={anuncio.id} />
      {temDestino ? (
        <a
          href={`/api/anuncio/${anuncio.id}`}
          target="_blank"
          rel="noopener sponsored"
          className={`${classe} hover:border-cyan-700`}
        >
          {conteudo}
        </a>
      ) : (
        <div className={classe}>{conteudo}</div>
      )}
    </aside>
  );
}
