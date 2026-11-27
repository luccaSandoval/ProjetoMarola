import { z } from "zod";

export const CATEGORIAS = [
  "quiosque",
  "restaurante",
  "pousada",
  "escola_surf",
  "passeio",
  "estacionamento",
] as const;
export type CategoriaAnunciante = (typeof CATEGORIAS)[number];

export const ROTULO_CATEGORIA: Record<CategoriaAnunciante, string> = {
  quiosque: "Quiosque",
  restaurante: "Restaurante",
  pousada: "Pousada",
  escola_surf: "Escola de surf",
  passeio: "Passeio",
  estacionamento: "Estacionamento particular",
};

export interface Anunciante {
  id: string;
  nome: string;
  categoria: CategoriaAnunciante;
  praia_id: string;
  estacionamento_id: string | null;
  titulo: string;
  texto: string | null;
  imagem_url: string | null;
  link_url: string | null;
  whatsapp: string | null;
  inicio: string;
  fim: string;
  ativo: boolean;
  notas_internas?: string | null;
}

/**
 * Escolhe o destaque a exibir entre os anúncios vigentes. Rotaciona de forma estável por
 * "semente" (ex.: hora do dia), para dividir a exposição sem mudar a cada recarregamento.
 */
export function escolherDestaque<T extends { id: string }>(lista: T[], semente: number): T | null {
  if (lista.length === 0) return null;
  const ordenada = [...lista].sort((a, b) => a.id.localeCompare(b.id));
  return ordenada[Math.abs(semente) % ordenada.length];
}

export function linkWhatsapp(numero: string, mensagem = "Olá! Vi vocês no Marola.") {
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`;
}

/** Destino do clique: site, se houver; senão WhatsApp. */
export function destinoAnuncio(a: Pick<Anunciante, "link_url" | "whatsapp">): string | null {
  if (a.link_url) return a.link_url;
  if (a.whatsapp) return linkWhatsapp(a.whatsapp);
  return null;
}

export interface MetricaDia {
  dia: string;
  visualizacoes: number;
  cliques: number;
}

export function resumirMetricas(dias: MetricaDia[]) {
  const visualizacoes = dias.reduce((s, d) => s + d.visualizacoes, 0);
  const cliques = dias.reduce((s, d) => s + d.cliques, 0);
  return {
    visualizacoes,
    cliques,
    /** Taxa de cliques em % (1 casa). */
    ctr: visualizacoes ? Math.round((cliques / visualizacoes) * 1000) / 10 : 0,
  };
}

// ---------------------------------------------------------------------------
// Formulário admin
// ---------------------------------------------------------------------------

const opcional = (schema: z.ZodType) =>
  z.preprocess((v) => (typeof v === "string" && v.trim() === "" ? null : v), schema.nullable());

const data = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida");

export const esquemaAnunciante = z
  .object({
    nome: z.string().trim().min(2, "Nome muito curto").max(120),
    categoria: z.enum(CATEGORIAS),
    praia_id: z.uuid("Escolha a praia"),
    estacionamento_id: opcional(z.uuid()),
    titulo: z.string().trim().min(3, "Título muito curto").max(80),
    texto: opcional(z.string().trim().max(240)),
    imagem_url: opcional(z.url("URL inválida")),
    link_url: opcional(z.url("URL inválida").regex(/^https?:\/\//, "Use http(s)://")),
    whatsapp: z.preprocess(
      (v) => (typeof v === "string" ? v.replace(/\D/g, "") || null : v),
      z
        .string()
        .regex(/^\d{10,13}$/, "Use DDI+DDD+número, ex.: 5512999999999")
        .nullable(),
    ),
    inicio: data,
    fim: data,
    ativo: z.boolean(),
    notas_internas: opcional(z.string().trim().max(1000)),
  })
  .refine((a) => a.fim >= a.inicio, { message: "O fim deve ser depois do início", path: ["fim"] })
  .refine((a) => a.categoria === "estacionamento" || a.estacionamento_id === null, {
    message: "Só anúncios de estacionamento podem ser vinculados a um ponto",
    path: ["estacionamento_id"],
  });

export function lerFormularioAnunciante(form: FormData) {
  const campo = (k: string) => form.get(k) ?? "";
  return esquemaAnunciante.safeParse({
    nome: campo("nome"),
    categoria: campo("categoria"),
    praia_id: campo("praia_id"),
    estacionamento_id: campo("estacionamento_id"),
    titulo: campo("titulo"),
    texto: campo("texto"),
    imagem_url: campo("imagem_url"),
    link_url: campo("link_url"),
    whatsapp: campo("whatsapp"),
    inicio: campo("inicio"),
    fim: campo("fim"),
    ativo: form.get("ativo") === "on",
    notas_internas: campo("notas_internas"),
  });
}
