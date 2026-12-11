/**
 * Open-Meteo: Marine API (ondas/swell/nível do mar) + Forecast API (vento, chuva, tempo).
 * Licença: dados CC BY 4.0 (atribuição obrigatória). A API gratuita é SÓ para uso não comercial;
 * para uso comercial informe OPEN_METEO_API_KEY (usa os hosts "customer-*").
 */

export interface Ponto {
  lat: number;
  lng: number;
}

export interface HoraPrevisao {
  /** Horário local (America/Sao_Paulo), formato "AAAA-MM-DDTHH:MM". */
  t: string;
  ondaM: number | null;
  ondaDir: number | null;
  ondaPeriodoS: number | null;
  swellM: number | null;
  swellDir: number | null;
  swellPeriodoS: number | null;
  nivelMarM: number | null;
  tempAguaC: number | null;
  ventoKmh: number | null;
  ventoDir: number | null;
  rajadaKmh: number | null;
  chuvaMm: number | null;
  chuvaProb: number | null;
  tempC: number | null;
  uv: number | null;
  codigoTempo: number | null;
}

const VARS_MAR = [
  "wave_height",
  "wave_direction",
  "wave_period",
  "swell_wave_height",
  "swell_wave_direction",
  "swell_wave_period",
  "sea_level_height_msl",
  "sea_surface_temperature",
] as const;

const VARS_TEMPO = [
  "wind_speed_10m",
  "wind_direction_10m",
  "wind_gusts_10m",
  "precipitation",
  "precipitation_probability",
  "temperature_2m",
  "uv_index",
  "weather_code",
] as const;

type Horario = { time: string[] } & Record<string, (number | null)[]>;
type RespostaLocal = { latitude: number; longitude: number; hourly: Horario };
type Resposta = RespostaLocal | RespostaLocal[];

function montarUrl(
  base: string,
  pontos: Ponto[],
  vars: readonly string[],
  apiKey?: string,
  extra = "",
) {
  const p = new URLSearchParams({
    latitude: pontos.map((x) => x.lat.toFixed(4)).join(","),
    longitude: pontos.map((x) => x.lng.toFixed(4)).join(","),
    hourly: vars.join(","),
    timezone: "America/Sao_Paulo",
    // Hoje + 6 dias (cobre o próximo fim de semana; ver DIAS_PREVISAO em lib/painel).
    forecast_days: "7",
    // Inclui as 24 h anteriores: o perfil snorkel usa a chuva recente (água turva).
    past_days: "1",
  });
  if (apiKey) p.set("apikey", apiKey);
  return `${base}?${p.toString()}${extra}`;
}

export function urlMarine(pontos: Ponto[], apiKey?: string) {
  const host = apiKey ? "customer-marine-api.open-meteo.com" : "marine-api.open-meteo.com";
  // cell_selection=sea: usa a célula de oceano mais próxima (praias ficam na borda da grade).
  return montarUrl(`https://${host}/v1/marine`, pontos, VARS_MAR, apiKey, "&cell_selection=sea");
}

export function urlTempo(pontos: Ponto[], apiKey?: string) {
  const host = apiKey ? "customer-api.open-meteo.com" : "api.open-meteo.com";
  return montarUrl(
    `https://${host}/v1/forecast`,
    pontos,
    VARS_TEMPO,
    apiKey,
    "&wind_speed_unit=kmh",
  );
}

const comoLista = (r: Resposta | null | undefined): (RespostaLocal | null)[] =>
  r == null ? [] : Array.isArray(r) ? r : [r];

/**
 * Junta as respostas de mar e tempo numa série horária por ponto (mesma ordem da entrada).
 * Se a resposta de tempo faltar (ex.: limite da API), os campos de tempo ficam nulos.
 */
export function normalizarPrevisao(
  qtdPontos: number,
  mar: Resposta | null,
  tempo: Resposta | null,
): HoraPrevisao[][] {
  const mares = comoLista(mar);
  const tempos = comoLista(tempo);
  const resultado: HoraPrevisao[][] = [];
  for (let i = 0; i < qtdPontos; i++) {
    const m = mares[i]?.hourly;
    const w = tempos[i]?.hourly;
    const horarios = m?.time ?? w?.time ?? [];
    const idxTempo = new Map((w?.time ?? []).map((t, j) => [t, j]));
    const v = (h: Horario | undefined, chave: string, j: number | undefined) =>
      h && j !== undefined ? (h[chave]?.[j] ?? null) : null;
    resultado.push(
      horarios.map((t, j) => {
        const jm = m ? j : undefined;
        const jw = idxTempo.get(t);
        return {
          t,
          ondaM: v(m, "wave_height", jm),
          ondaDir: v(m, "wave_direction", jm),
          ondaPeriodoS: v(m, "wave_period", jm),
          swellM: v(m, "swell_wave_height", jm),
          swellDir: v(m, "swell_wave_direction", jm),
          swellPeriodoS: v(m, "swell_wave_period", jm),
          nivelMarM: v(m, "sea_level_height_msl", jm),
          tempAguaC: v(m, "sea_surface_temperature", jm),
          ventoKmh: v(w, "wind_speed_10m", jw),
          ventoDir: v(w, "wind_direction_10m", jw),
          rajadaKmh: v(w, "wind_gusts_10m", jw),
          chuvaMm: v(w, "precipitation", jw),
          chuvaProb: v(w, "precipitation_probability", jw),
          tempC: v(w, "temperature_2m", jw),
          uv: v(w, "uv_index", jw),
          codigoTempo: v(w, "weather_code", jw),
        };
      }),
    );
  }
  return resultado;
}
