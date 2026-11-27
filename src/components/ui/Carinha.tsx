/**
 * Mascote do Marola, desenhado a partir do ícone: rosto em traço de caneta com bochechas
 * rosadas. O humor acompanha a nota (feliz ≥ 7,5 · ok ≥ 5 · triste < 5).
 */
export type Humor = "feliz" | "ok" | "triste" | "neutro";

export function humorDaNota(nota: number): Humor {
  return nota >= 7.5 ? "feliz" : nota >= 5 ? "ok" : "triste";
}

const PREENCHIMENTO: Record<Humor, string> = {
  feliz: "var(--color-menta)",
  ok: "var(--color-sol)",
  triste: "var(--color-coral)",
  neutro: "#ffffff",
};

const BOCA: Record<Humor, string> = {
  feliz: "M38 60 Q50 73 62 60",
  ok: "M40 64 Q50 61 60 64",
  triste: "M39 68 Q50 57 61 68",
  neutro: "M38 60 Q50 73 62 60",
};

export function Carinha({
  humor = "neutro",
  tamanho = 44,
  titulo,
}: {
  humor?: Humor;
  tamanho?: number;
  titulo?: string;
}) {
  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 100 100"
      role={titulo ? "img" : undefined}
      aria-label={titulo}
      aria-hidden={titulo ? undefined : true}
      className="shrink-0"
    >
      <path
        d="M51 7 C73 6 93 25 92 49 C93 73 73 93 49 92 C25 93 7 74 8 50 C7 26 28 8 51 7 Z"
        fill={PREENCHIMENTO[humor]}
        stroke="#141414"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <circle cx="36" cy="43" r="4.5" fill="#141414" />
      <circle cx="65" cy="42" r="4.5" fill="#141414" />
      <g opacity={humor === "neutro" ? 1 : 0.95}>
        <ellipse cx="25" cy="56" rx="10" ry="6.5" fill="#f6a5a0" />
        <ellipse cx="76" cy="56" rx="10" ry="6.5" fill="#f6a5a0" />
        <rect
          x="19"
          y="54.5"
          width="12"
          height="3"
          rx="1.5"
          fill="#fff"
          transform="rotate(-12 25 56)"
        />
        <rect
          x="70"
          y="54.5"
          width="12"
          height="3"
          rx="1.5"
          fill="#fff"
          transform="rotate(8 76 56)"
        />
      </g>
      <path d={BOCA[humor]} fill="none" stroke="#141414" strokeWidth="4.5" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ tamanho = 34 }: { tamanho?: number }) {
  return (
    <span className="inline-flex items-center gap-2">
      <Carinha tamanho={tamanho} />
      <span className="font-mao text-2xl leading-none">marola</span>
    </span>
  );
}
