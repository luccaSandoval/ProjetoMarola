/**
 * Ilustração chapada de praia, gerada a partir do nome da praia (sempre a mesma para a mesma
 * praia) e das condições do dia. Sem fotos: nada de direitos de imagem, e tudo leve (SVG).
 *
 * - `semente`: geralmente o slug da praia (define montanhas, coqueiros, barco, posição do sol).
 * - `agitacao`: 0 (mar liso) a 1 (mar agitado) — mais ondas e espuma.
 * - `aviso`: pinta uma bandeira vermelha na areia (água imprópria / alerta).
 */

function hash(texto: string) {
  let h = 2166136261;
  for (const c of texto) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

function aleatorio(semente: string) {
  let s = hash(semente) || 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function Coqueiro({
  x,
  y,
  escala,
  espelhar,
}: {
  x: number;
  y: number;
  escala: number;
  espelhar: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${espelhar ? -escala : escala} ${escala})`}>
      <path
        d="M0 0 C 4 -40 14 -78 30 -104"
        fill="none"
        stroke="#1d5fae"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <g fill="#1f6fd0">
        <path d="M30 -104 C 10 -118 -16 -116 -30 -100 C -10 -106 8 -102 30 -104 Z" />
        <path d="M30 -104 C 18 -128 0 -138 -18 -136 C 0 -126 16 -116 30 -104 Z" />
        <path d="M30 -104 C 44 -128 64 -132 80 -122 C 62 -120 46 -114 30 -104 Z" />
        <path d="M30 -104 C 52 -110 74 -100 84 -84 C 66 -94 48 -98 30 -104 Z" />
        <path d="M30 -104 C 30 -84 20 -66 6 -58 C 16 -74 22 -90 30 -104 Z" />
      </g>
    </g>
  );
}

export function Cena({
  semente,
  agitacao = 0.3,
  aviso = false,
  className = "",
  titulo,
}: {
  semente: string;
  agitacao?: number;
  aviso?: boolean;
  className?: string;
  titulo?: string;
}) {
  const r = aleatorio(semente);
  const id = `c${hash(semente).toString(36)}`;
  // Elementos principais ficam no miolo (x 120–280) para sobreviver a cortes estreitos (cartões altos).
  const solX = 130 + r() * 140;
  const solY = 70 + r() * 30;
  const temMontanha = r() > 0.25;
  const m1 = 90 + r() * 80;
  const m2 = 220 + r() * 120;
  const coqueiroLado = r() > 0.5;
  const temCoqueiro = r() > 0.2;
  const temBarco = r() > 0.35;
  const barcoX = 130 + r() * 140;
  const ilha = r() > 0.6;
  const ag = Math.min(1, Math.max(0, agitacao));
  const linhasOnda = 2 + Math.round(ag * 4);

  return (
    <svg
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      role={titulo ? "img" : undefined}
      aria-label={titulo}
      aria-hidden={titulo ? undefined : true}
    >
      <defs>
        <linearGradient id={`${id}-ceu`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bfe6fb" />
          <stop offset="1" stopColor="#fdeef0" />
        </linearGradient>
        <linearGradient id={`${id}-mar`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3fb1ec" />
          <stop offset="1" stopColor="#1677d6" />
        </linearGradient>
        <linearGradient id={`${id}-areia`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbe7cf" />
          <stop offset="1" stopColor="#f3d3b4" />
        </linearGradient>
      </defs>

      <rect width="400" height="300" fill={`url(#${id}-ceu)`} />
      <circle cx={solX} cy={solY} r="38" fill="#f8b4ab" />
      <g fill="#fff" opacity="0.85">
        <ellipse cx={(solX + 140) % 400} cy="52" rx="34" ry="9" />
        <ellipse cx={(solX + 250) % 400} cy="84" rx="24" ry="7" />
      </g>

      {temMontanha && (
        <g>
          <path d={`M-20 170 L ${m1} 98 L ${m1 + 110} 170 Z`} fill="#a9d4f2" />
          <path d={`M${m2 - 120} 170 L ${m2} 112 L ${m2 + 140} 170 Z`} fill="#c4e2f7" />
        </g>
      )}

      <rect y="166" width="400" height="90" fill={`url(#${id}-mar)`} />
      {ilha && <path d="M250 168 q 30 -22 60 0 Z" fill="#2c8fd8" />}
      <g stroke="#ffffff" strokeLinecap="round" fill="none" opacity="0.75">
        {Array.from({ length: linhasOnda }, (_, i) => {
          const y = 182 + i * (60 / linhasOnda);
          const x = (i * 97 + solX) % 300;
          const w = 30 + ag * 40;
          return (
            <path
              key={i}
              d={`M${x} ${y} q ${w / 4} ${-3 - ag * 5} ${w / 2} 0 t ${w / 2} 0`}
              strokeWidth={2 + ag * 1.5}
            />
          );
        })}
      </g>

      {temBarco && (
        <g transform={`translate(${barcoX} 176)`}>
          <path d="M0 0 L 0 -26 L 16 -2 Z" fill="#fff" />
          <path d="M-12 2 L 22 2 L 16 8 L -6 8 Z" fill="#e0544a" />
        </g>
      )}

      {/* espuma na beira */}
      <path
        d={`M0 248 q 25 ${-6 - ag * 6} 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 V 300 H 0 Z`}
        fill="#ffffff"
        opacity="0.9"
      />
      <path d="M0 258 C 120 236 260 270 400 246 V 300 H 0 Z" fill={`url(#${id}-areia)`} />

      {temCoqueiro && (
        <Coqueiro x={coqueiroLado ? 290 : 110} y={286} escala={1.05} espelhar={coqueiroLado} />
      )}

      {aviso && (
        <g transform={`translate(${coqueiroLado ? 150 : 250} 280)`}>
          <line x1="0" y1="0" x2="0" y2="-44" stroke="#12343b" strokeWidth="3" />
          <path d="M0 -44 L 26 -36 L 0 -28 Z" fill="#e0544a" />
        </g>
      )}
    </svg>
  );
}

/** Agitação 0–1 a partir da onda estimada na praia (m). */
export function agitacaoDaOnda(ondaM: number | null) {
  if (ondaM === null) return 0.3;
  return Math.min(1, ondaM / 1.6);
}
