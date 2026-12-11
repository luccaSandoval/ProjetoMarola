import type { PontoCardeal } from "@/lib/geo";

export const REGIOES = ["sul", "centro", "norte"] as const;
export type Regiao = (typeof REGIOES)[number];

export const NIVEIS_ABRIGO = ["abrigada", "semi", "exposta"] as const;
export type NivelAbrigo = (typeof NIVEIS_ABRIGO)[number];

export const PERFIS_PRAIA = ["familia", "surf", "sossego", "trilha", "snorkel"] as const;
export type PerfilPraia = (typeof PERFIS_PRAIA)[number];

export const ITENS_ESTRUTURA = ["quiosques", "estacionamento", "banheiro"] as const;
export type ItemEstrutura = (typeof ITENS_ESTRUTURA)[number];

export const CAMPOS_VALIDAVEIS = [
  "coordenadas",
  "orientacao",
  "abrigo",
  "perfis",
  "estrutura",
] as const;
export type CampoValidavel = (typeof CAMPOS_VALIDAVEIS)[number];

export const EFEITOS_DIRECAO = ["bloqueia", "parcial", "entra"] as const;
export type EfeitoDirecao = (typeof EFEITOS_DIRECAO)[number];

export type StatusValidacao = "a_validar" | "validado";

export interface Praia {
  id: string;
  slug: string;
  nome: string;
  regiao: Regiao;
  lat: number;
  lng: number;
  orientacao_graus: number;
  abrigo: NivelAbrigo;
  abrigo_por_direcao: Partial<Record<PontoCardeal, EfeitoDirecao>>;
  perfis: PerfilPraia[];
  estrutura: Record<ItemEstrutura, boolean>;
  popularidade: number;
  foto_url: string | null;
  descricao: string | null;
  notas_internas: string | null;
  status_validacao: StatusValidacao;
  campos_a_validar: CampoValidavel[];
  ativo: boolean;
  atualizado_em: string;
}

export const ROTULOS = {
  regiao: { sul: "Sul", centro: "Centro", norte: "Norte" } satisfies Record<Regiao, string>,
  abrigo: { abrigada: "Abrigada", semi: "Semiabrigada", exposta: "Exposta" } satisfies Record<
    NivelAbrigo,
    string
  >,
  perfil: {
    familia: "Família",
    surf: "Surf",
    sossego: "Sossego",
    trilha: "Trilha",
    snorkel: "Snorkel",
  } satisfies Record<PerfilPraia, string>,
  estrutura: {
    quiosques: "Quiosques",
    estacionamento: "Estacionamento",
    banheiro: "Banheiro",
  } satisfies Record<ItemEstrutura, string>,
  campo: {
    coordenadas: "Coordenadas",
    orientacao: "Orientação",
    abrigo: "Abrigo ao swell",
    perfis: "Perfis",
    estrutura: "Estrutura",
  } satisfies Record<CampoValidavel, string>,
  efeito: { bloqueia: "Bloqueia", parcial: "Parcial", entra: "Entra" } satisfies Record<
    EfeitoDirecao,
    string
  >,
};
