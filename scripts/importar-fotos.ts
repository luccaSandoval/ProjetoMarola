/**
 * Importa as fotos curadas de src/data/fotos-praias.json para o banco (idempotente: só insere
 * as que ainda não existem). Rode depois de criar o banco:  npm run fotos:importar
 */
import fotos from "../src/data/fotos-praias.json";
import { clienteServico } from "../src/lib/supabase/servico";

type Entrada = {
  url: string;
  autor: string;
  licenca: string;
  licenca_url?: string;
  fonte_url?: string;
  descricao?: string;
};

async function main() {
  const db = clienteServico();
  const { data: praias, error } = await db.from("praias").select("id, slug");
  if (error) throw error;
  const idPorSlug = new Map(praias.map((p) => [p.slug, p.id]));
  const linhas = Object.entries(fotos as Record<string, Entrada[]>).flatMap(([slug, lista]) => {
    const praia_id = idPorSlug.get(slug);
    if (!praia_id) return [];
    return lista.map((f, ordem) => ({
      praia_id,
      url: f.url,
      autor: f.autor,
      licenca: f.licenca,
      licenca_url: f.licenca_url ?? null,
      fonte_url: f.fonte_url ?? null,
      descricao: f.descricao ?? null,
      ordem,
    }));
  });
  if (linhas.length === 0) return console.log("Nenhuma foto para importar.");
  const { data, error: e2 } = await db
    .from("fotos_praia")
    .upsert(linhas, { onConflict: "praia_id,url", ignoreDuplicates: true })
    .select("id");
  if (e2) throw e2;
  console.log(`✔ ${linhas.length} fotos no arquivo, ${data?.length ?? 0} novas no banco.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
