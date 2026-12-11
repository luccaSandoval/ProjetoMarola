import * as SunCalc from "suncalc";

const fmt = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Sao_Paulo",
  hour: "2-digit",
  minute: "2-digit",
});

/** Nascer e pôr do sol (HH:MM, horário de Brasília), calculados localmente. */
export function horariosSol(data: Date, lat: number, lng: number) {
  // Meio-dia local evita pegar o dia errado por causa do fuso.
  const ref = new Date(data);
  ref.setUTCHours(15, 0, 0, 0);
  const t = SunCalc.getTimes(ref, lat, lng);
  const f = (d: Date | null) => (d ? fmt.format(d) : null);
  return { nascer: f(t.sunrise), por: f(t.sunset) };
}
