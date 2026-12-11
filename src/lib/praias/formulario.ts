import { z } from "zod";
import {
  CAMPOS_VALIDAVEIS,
  EFEITOS_DIRECAO,
  ITENS_ESTRUTURA,
  NIVEIS_ABRIGO,
  PERFIS_PRAIA,
  REGIOES,
} from "@/lib/tipos";

export const PONTOS_CARDEAIS = ["N", "NE", "L", "SE", "S", "SO", "O", "NO"] as const;

const numero = (min: number, max: number) =>
  z.preprocess(
    (v) => (typeof v === "string" ? Number(v.replace(",", ".")) : v),
    z.number({ error: "Informe um número" }).min(min).max(max),
  );

const textoOpcional = z.preprocess(
  (v) => (typeof v === "string" && v.trim() === "" ? null : v),
  z.string().trim().max(2000).nullable(),
);

export const esquemaPraia = z.object({
  nome: z.string().trim().min(2, "Nome muito curto").max(80),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, "Use apenas letras minúsculas, números e hífen"),
  regiao: z.enum(REGIOES),
  lat: numero(-24.5, -22.5),
  lng: numero(-46, -44),
  orientacao_graus: numero(0, 359).pipe(z.number().int()),
  abrigo: z.enum(NIVEIS_ABRIGO),
  abrigo_por_direcao: z.partialRecord(z.enum(PONTOS_CARDEAIS), z.enum(EFEITOS_DIRECAO)),
  perfis: z.array(z.enum(PERFIS_PRAIA)),
  estrutura: z.object(
    Object.fromEntries(ITENS_ESTRUTURA.map((i) => [i, z.boolean()])) as Record<
      (typeof ITENS_ESTRUTURA)[number],
      z.ZodBoolean
    >,
  ),
  popularidade: numero(1, 5).pipe(z.number().int()),
  foto_url: z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? null : v),
    z.url("URL inválida").nullable(),
  ),
  descricao: textoOpcional,
  notas_internas: textoOpcional,
  status_validacao: z.enum(["a_validar", "validado"]),
  campos_a_validar: z.array(z.enum(CAMPOS_VALIDAVEIS)),
  ativo: z.boolean(),
});

export type DadosPraia = z.infer<typeof esquemaPraia>;

/** Converte o FormData do formulário admin em objeto e valida. */
export function lerFormularioPraia(form: FormData) {
  const abrigoPorDirecao: Record<string, string> = {};
  for (const p of PONTOS_CARDEAIS) {
    const v = form.get(`direcao_${p}`);
    if (typeof v === "string" && v !== "") abrigoPorDirecao[p] = v;
  }
  const bruto = {
    nome: form.get("nome"),
    slug: form.get("slug"),
    regiao: form.get("regiao"),
    lat: form.get("lat"),
    lng: form.get("lng"),
    orientacao_graus: form.get("orientacao_graus"),
    abrigo: form.get("abrigo"),
    abrigo_por_direcao: abrigoPorDirecao,
    perfis: form.getAll("perfis"),
    estrutura: Object.fromEntries(
      ITENS_ESTRUTURA.map((i) => [i, form.get(`estrutura_${i}`) === "on"]),
    ),
    popularidade: form.get("popularidade"),
    foto_url: form.get("foto_url") ?? "",
    descricao: form.get("descricao") ?? "",
    notas_internas: form.get("notas_internas") ?? "",
    campos_a_validar: form.getAll("campos_a_validar"),
    status_validacao: form.getAll("campos_a_validar").length === 0 ? "validado" : "a_validar",
    ativo: form.get("ativo") === "on",
  };
  return esquemaPraia.safeParse(bruto);
}
