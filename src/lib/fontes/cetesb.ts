/**
 * Balneabilidade da CETESB.
 * Fonte: camada pública ArcGIS "Hosted/Praias" (retrato atual das praias monitoradas no litoral de SP),
 * a mesma que alimenta o mapa de qualidade das praias da CETESB. Não é uma API documentada
 * oficialmente: o formato pode mudar sem aviso. O admin permite correção manual.
 */

export const ID_MUNICIPIO_UBATUBA = "701";

export function urlCetesb(idMunicipio = ID_MUNICIPIO_UBATUBA) {
  const p = new URLSearchParams({
    f: "json",
    where: `id_municipio='${idMunicipio}'`,
    outFields: "id_praia,praia,qualidade,classificacao_texto,data_amostra_final",
    returnGeometry: "false",
  });
  return `https://arcgis.cetesb.sp.gov.br/server/rest/services/Hosted/Praias/FeatureServer/0/query?${p}`;
}

export interface PontoCetesb {
  id: string;
  nome: string;
  /** true = própria, false = imprópria, null = sem classificação. */
  propria: boolean | null;
  /** Data da última amostra (AAAA-MM-DD, horário de Brasília). */
  data: string | null;
}

type RespostaCetesb = {
  features?: { attributes: Record<string, unknown> }[];
  error?: { message?: string };
};

const dataLocal = (ms: number) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date(ms));

export function interpretarCetesb(resp: RespostaCetesb): PontoCetesb[] {
  if (resp.error) throw new Error(`CETESB: ${resp.error.message ?? "erro desconhecido"}`);
  if (!Array.isArray(resp.features))
    throw new Error("CETESB: resposta sem 'features' (formato mudou?)");
  return resp.features.map(({ attributes: a }) => {
    const q = a.qualidade;
    const texto = String(a.classificacao_texto ?? "").toLowerCase();
    let propria: boolean | null = null;
    if (q === 1 || texto.startsWith("própria")) propria = true;
    if (q === 0 || texto.startsWith("imprópria")) propria = false;
    return {
      id: String(a.id_praia),
      nome: String(a.praia ?? "").trim(),
      propria,
      data: typeof a.data_amostra_final === "number" ? dataLocal(a.data_amostra_final) : null,
    };
  });
}

export type StatusAgua = "propria" | "impropria" | "sem_dados";

/** Dias após os quais um boletim é considerado velho demais para valer. */
export const VALIDADE_BOLETIM_DIAS = 15;

/**
 * Consolida os pontos de uma praia: se QUALQUER ponto estiver impróprio, a praia é marcada imprópria
 * (critério conservador). Sem pontos válidos ou com boletim velho → sem_dados.
 */
export function consolidarPraia(
  todos: PontoCetesb[],
  ids: string[],
  hoje: Date = new Date(),
): { status: StatusAgua; data_amostra: string | null; pontos: PontoCetesb[] } {
  const pontos = todos.filter((p) => ids.includes(p.id));
  const validos = pontos.filter((p) => p.propria !== null && p.data);
  if (validos.length === 0) return { status: "sem_dados", data_amostra: null, pontos };

  const data = validos
    .map((p) => p.data!)
    .sort()
    .at(-1)!;
  const idadeDias = (hoje.getTime() - new Date(`${data}T12:00:00-03:00`).getTime()) / 86_400_000;
  if (idadeDias > VALIDADE_BOLETIM_DIAS) return { status: "sem_dados", data_amostra: data, pontos };

  const status = validos.some((p) => p.propria === false) ? "impropria" : "propria";
  return { status, data_amostra: data, pontos };
}
