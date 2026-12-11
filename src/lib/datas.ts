/** Utilitários de data no fuso de Ubatuba (America/Sao_Paulo). */
const TZ = "America/Sao_Paulo";

const partes = (d: Date) => {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: TZ,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(d)
      .map((x) => [x.type, x.value]),
  );
  return p as Record<"year" | "month" | "day" | "hour" | "minute", string>;
};

/** "AAAA-MM-DD" local. */
export function dataLocal(d: Date = new Date()) {
  const p = partes(d);
  return `${p.year}-${p.month}-${p.day}`;
}

/** "AAAA-MM-DDTHH:00" local (mesmo formato das séries do Open-Meteo). */
export function horaLocal(d: Date = new Date()) {
  const p = partes(d);
  return `${p.year}-${p.month}-${p.day}T${p.hour}:00`;
}

/** Hora local (0–23). */
export function horaDoDia(d: Date = new Date()) {
  return Number(partes(d).hour);
}

/** Dia da semana local (0 = domingo). */
export function diaDaSemana(d: Date = new Date()) {
  return new Date(`${dataLocal(d)}T12:00:00-03:00`).getUTCDay();
}

/** "sexta-feira, 27 de novembro" → "Sexta-feira, 27 de novembro". */
export function primeiraMaiuscula(texto: string) {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}
