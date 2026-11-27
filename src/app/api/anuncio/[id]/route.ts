import { destinoAnuncio, type Anunciante } from "@/lib/anunciantes";
import { clientePublico } from "@/lib/supabase/publico";

/** Registra o clique (agregado por dia) e redireciona ao site/WhatsApp do anunciante. */
export async function GET(request: Request, ctx: RouteContext<"/api/anuncio/[id]">) {
  const { id } = await ctx.params;
  const db = clientePublico();
  const { data } = await db
    .from("anunciantes")
    .select("link_url, whatsapp")
    .eq("id", id)
    .maybeSingle();
  const destino = data ? destinoAnuncio(data as Pick<Anunciante, "link_url" | "whatsapp">) : null;
  if (!destino) return Response.redirect(new URL("/", request.url), 302);
  await db.rpc("registrar_evento_anuncio", { p_id: id, p_tipo: "clique" });
  return Response.redirect(destino, 302);
}
