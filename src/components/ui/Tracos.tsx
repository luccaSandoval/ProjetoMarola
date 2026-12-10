/** Ícones de traço (24×24, stroke 2, estilo Lucide) usados no design v4. */
import type { ReactNode } from "react";

export type NomeTraco =
  | "sol"
  | "mapa"
  | "reportar"
  | "perfil"
  | "local"
  | "voltar"
  | "ir"
  | "onda"
  | "swell"
  | "vento"
  | "agua"
  | "mare"
  | "carro"
  | "info";

const DESENHOS: Record<NomeTraco, ReactNode> = {
  sol: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </>
  ),
  mapa: (
    <>
      <path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z" />
      <path d="M9 4v14M15 6v14" />
    </>
  ),
  reportar: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v8M8 12h8" />
    </>
  ),
  perfil: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </>
  ),
  local: (
    <>
      <path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  voltar: <path d="m15 18-6-6 6-6" />,
  ir: <path d="m3 11 18-8-8 18-2-8-8-2z" />,
  onda: (
    <>
      <path d="M2 12c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2" />
      <path d="M2 17c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2" />
    </>
  ),
  swell: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m15 9-6 6M15 9h-4M15 9v4" />
    </>
  ),
  vento: (
    <>
      <path d="M3 8h11a3 3 0 1 0-3-3" />
      <path d="M3 12h16a3 3 0 1 1-3 3" />
      <path d="M3 16h7" />
    </>
  ),
  agua: <path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z" />,
  mare: (
    <>
      <path d="M2 19c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2" />
      <path d="M12 14V4M8 8l4-4 4 4" />
    </>
  ),
  carro: (
    <>
      <path d="M5 17h14M5 17a2 2 0 1 0 4 0M15 17a2 2 0 1 0 4 0M3 17v-5l2-5h14l2 5v5" />
      <path d="M3 12h18" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" />
    </>
  ),
};

export function Traco({
  nome,
  tamanho = 24,
  espessura = 2,
}: {
  nome: NomeTraco;
  tamanho?: number;
  espessura?: number;
}) {
  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={espessura}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="shrink-0"
    >
      {DESENHOS[nome]}
    </svg>
  );
}
