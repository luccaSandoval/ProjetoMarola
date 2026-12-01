/**
 * Ícones chapados e "fofos" (estilo adesivo de praia), desenhados em SVG 48×48.
 * Use dentro de <Bloco> para o quadradinho pastel arredondado.
 */
import type { ReactNode } from "react";

export type NomeIcone =
  | "familia"
  | "surf"
  | "sossego"
  | "onda"
  | "vento"
  | "gota"
  | "sol"
  | "mare"
  | "pessoas"
  | "carro"
  | "chuva"
  | "bandeira"
  | "termometro"
  | "inicio"
  | "mapa"
  | "boletim";

const T = "#12343b"; // tinta

const DESENHOS: Record<NomeIcone, ReactNode> = {
  familia: (
    <>
      <path d="M8 22 Q24 4 40 22 Z" fill="#ff8f80" />
      <path d="M8 22 Q14 17 18 22 Q24 16 30 22 Q34 17 40 22" fill="#ffd66b" />
      <rect x="23" y="21" width="2.5" height="20" rx="1.2" fill={T} />
      <ellipse cx="24" cy="42" rx="12" ry="3" fill="#f3d3b4" />
    </>
  ),
  surf: (
    <>
      <path d="M33 6 C 44 12 36 30 18 42 C 10 46 4 42 8 34 C 14 22 24 8 33 6 Z" fill="#ffd66b" />
      <path
        d="M31 9 C 26 20 18 31 10 38"
        stroke="#ff8f80"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
    </>
  ),
  sossego: (
    <>
      <path
        d="M14 42 C 16 30 20 22 26 16"
        stroke="#1d5fae"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M26 16 C 18 8 8 10 4 16 C 12 13 18 14 26 16 Z" fill="#23a37f" />
      <path d="M26 16 C 30 6 40 4 46 10 C 38 10 32 12 26 16 Z" fill="#23a37f" />
      <path d="M26 16 C 36 16 42 22 42 30 C 38 24 32 20 26 16 Z" fill="#2fbf8f" />
      <ellipse cx="22" cy="43" rx="16" ry="3" fill="#f3d3b4" />
    </>
  ),
  onda: (
    <>
      <path
        d="M4 30 C 10 18 22 14 30 20 C 24 20 22 26 26 30 C 30 34 38 32 44 28 V 42 H 4 Z"
        fill="#1d8a8a"
      />
      <path
        d="M30 20 C 24 20 22 26 26 30"
        stroke="#fff"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
    </>
  ),
  vento: (
    <g stroke="#1d8a8a" strokeWidth="3.5" fill="none" strokeLinecap="round">
      <path d="M6 18 H 30 a 6 6 0 1 0 -6 -6" />
      <path d="M6 26 H 38 a 6 6 0 1 1 -6 6" />
      <path d="M6 34 H 22" />
    </g>
  ),
  gota: (
    <>
      <path d="M24 5 C 32 16 38 23 38 30 a 14 14 0 0 1 -28 0 C 10 23 16 16 24 5 Z" fill="#3fb1ec" />
      <path
        d="M17 30 a 7 7 0 0 0 7 7"
        stroke="#fff"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
    </>
  ),
  sol: (
    <>
      <g stroke="#ffc94a" strokeWidth="3.5" strokeLinecap="round">
        <path d="M24 3v6M24 39v6M3 24h6M39 24h6M9 9l4 4M35 35l4 4M39 9l-4 4M13 35l-4 4" />
      </g>
      <circle cx="24" cy="24" r="11" fill="#ffd66b" />
      <circle cx="20" cy="22" r="1.6" fill={T} />
      <circle cx="28" cy="22" r="1.6" fill={T} />
      <path d="M20 27 q4 3.5 8 0" stroke={T} strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <circle cx="17" cy="26" r="2" fill="#f6a5a0" />
      <circle cx="31" cy="26" r="2" fill="#f6a5a0" />
    </>
  ),
  mare: (
    <>
      <path d="M4 34 q 5 -5 10 0 t 10 0 t 10 0 t 10 0 V 44 H 4 Z" fill="#3fb1ec" />
      <path
        d="M24 26 V 6 M17 13 L 24 6 L 31 13"
        stroke="#1d8a8a"
        strokeWidth="3.5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
  pessoas: (
    <>
      <circle cx="17" cy="16" r="6" fill="#ff8f80" />
      <path d="M6 40 a 11 11 0 0 1 22 0 Z" fill="#ff8f80" />
      <circle cx="32" cy="18" r="5" fill="#1d8a8a" />
      <path d="M23 40 a 9.5 9.5 0 0 1 19 0 Z" fill="#1d8a8a" />
    </>
  ),
  carro: (
    <>
      <path d="M8 30 L 12 18 Q 13 15 17 15 H 31 Q 35 15 36 18 L 40 30 Z" fill="#3fb1ec" />
      <rect x="5" y="28" width="38" height="10" rx="4" fill="#1d8a8a" />
      <rect x="15" y="19" width="18" height="8" rx="2" fill="#e3f0fc" />
      <circle cx="14" cy="39" r="4.5" fill={T} />
      <circle cx="34" cy="39" r="4.5" fill={T} />
    </>
  ),
  chuva: (
    <>
      <path d="M12 26 a 8 8 0 0 1 2 -15.7 A 11 11 0 0 1 35 12 a 7 7 0 0 1 1 14 Z" fill="#93a3b8" />
      <g stroke="#3fb1ec" strokeWidth="3" strokeLinecap="round">
        <path d="M16 32 l -2 6M25 32 l -2 6M34 32 l -2 6" />
      </g>
    </>
  ),
  bandeira: (
    <>
      <rect x="12" y="6" width="3" height="36" rx="1.5" fill={T} />
      <path d="M15 8 L 38 14 L 15 22 Z" fill="#e0544a" />
      <ellipse cx="14" cy="42" rx="9" ry="2.5" fill="#f3d3b4" />
    </>
  ),
  termometro: (
    <>
      <rect
        x="19"
        y="5"
        width="10"
        height="28"
        rx="5"
        fill="#e3f0fc"
        stroke="#1d8a8a"
        strokeWidth="2"
      />
      <circle cx="24" cy="36" r="8" fill="#ff8f80" />
      <rect x="22" y="16" width="4" height="18" rx="2" fill="#ff8f80" />
    </>
  ),
  inicio: (
    <path
      d="M6 22 L 24 7 L 42 22 V 40 a 2 2 0 0 1 -2 2 H 30 V 30 H 18 V 42 H 8 a 2 2 0 0 1 -2 -2 Z"
      fill="currentColor"
    />
  ),
  mapa: (
    <path
      d="M24 4 C 15 4 9 11 9 19 C 9 30 24 44 24 44 C 24 44 39 30 39 19 C 39 11 33 4 24 4 Z M 24 25 a 6 6 0 1 1 0 -12 a 6 6 0 0 1 0 12 Z"
      fill="currentColor"
      fillRule="evenodd"
    />
  ),
  boletim: (
    <>
      <rect x="8" y="6" width="32" height="36" rx="6" fill="currentColor" />
      <g stroke="var(--fundo)" strokeWidth="3" strokeLinecap="round">
        <path d="M15 17h18M15 25h18M15 33h10" />
      </g>
    </>
  ),
};

export function Icone({ nome, tamanho = 28 }: { nome: NomeIcone; tamanho?: number }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 48 48" aria-hidden className="shrink-0">
      {DESENHOS[nome]}
    </svg>
  );
}

const FUNDOS = {
  azul: "bg-oceano-claro dark:bg-cyan-950",
  sol: "bg-amber-50 dark:bg-amber-950",
  coral: "bg-rose-100 dark:bg-rose-900",
  menta: "bg-emerald-50 dark:bg-emerald-900",
  areia: "bg-areia dark:bg-slate-800",
} as const;

/** Quadradinho pastel com ícone dentro (como os ícones de app da referência). */
export function Bloco({
  nome,
  fundo = "azul",
  tamanho = 48,
}: {
  nome: NomeIcone;
  fundo?: keyof typeof FUNDOS;
  tamanho?: number;
}) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-2xl ${FUNDOS[fundo]}`}
      style={{ width: tamanho, height: tamanho }}
    >
      <Icone nome={nome} tamanho={Math.round(tamanho * 0.62)} />
    </span>
  );
}
