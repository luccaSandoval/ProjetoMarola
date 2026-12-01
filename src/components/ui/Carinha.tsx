/**
 * Mascote do Marola (do logo do sol): rosto de traço feito à mão, olhinhos fechados e sorriso.
 * O humor acompanha a nota: feliz (≥ 7,5) · ok (≥ 5) · triste (< 5). "neutro" = branco.
 * O logo completo (com os raios) é <LogoSol>.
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

const T = "#141414";

/** Cabeça com contorno levemente irregular (coordenadas do desenho original). */
const CABECA =
  "M975 585 C 1110 588 1240 640 1305 725 C 1385 830 1382 965 1360 1062 C 1330 1185 1262 1268 1180 1318 C 1098 1362 1000 1360 942 1358 C 800 1354 662 1310 600 1203 C 545 1103 553 962 598 860 C 648 742 800 622 975 585 Z";

const RAIOS = [
  "M825 402 Q 824 434 848 460",
  "M1062 380 L 1057 438",
  "M1305 490 Q 1286 500 1270 514",
  "M1467 638 Q 1446 653 1427 672",
  "M1555 836 Q 1528 836 1505 846",
  "M1499 1037 Q 1528 1043 1557 1045",
  "M1435 1252 Q 1460 1268 1480 1288",
  "M1263 1414 Q 1282 1438 1297 1462",
  "M1069 1497 Q 1075 1523 1077 1550",
  "M829 1502 L 819 1550",
  "M632 1415 Q 614 1442 590 1464",
  "M512 1281 L 458 1307",
  "M440 1063 Q 410 1080 378 1074",
  "M433 873 Q 402 874 373 866",
  "M498 690 Q 474 683 460 662",
  "M596 515 Q 609 538 628 560",
];

function Rosto({ humor }: { humor: Humor }) {
  const olhosFechados = humor === "feliz" || humor === "neutro";
  return (
    <g fill="none" stroke={T} strokeWidth="44" strokeLinecap="round" strokeLinejoin="round">
      {olhosFechados ? (
        <>
          <path d="M710 915 Q 722 990 770 990 Q 812 990 817 917" />
          <path d="M1118 922 Q 1116 990 1160 990 Q 1198 986 1205 920" />
        </>
      ) : (
        <g fill={T} stroke="none">
          <circle cx="765" cy="950" r="34" />
          <circle cx="1160" cy="950" r="34" />
        </g>
      )}
      {humor === "triste" ? (
        <path d="M850 1150 Q 960 1060 1075 1150" />
      ) : humor === "ok" ? (
        <path d="M860 1120 Q 960 1140 1065 1120" />
      ) : (
        <path d="M830 1095 Q 895 1176 960 1173 Q 1030 1170 1095 1095" />
      )}
    </g>
  );
}

/** Rosto do mascote (sem raios), colorido pela nota — usado no selo de nota. */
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
      viewBox="530 545 880 850"
      role={titulo ? "img" : undefined}
      aria-label={titulo}
      aria-hidden={titulo ? undefined : true}
      className="shrink-0"
    >
      <path
        d={CABECA}
        fill={PREENCHIMENTO[humor]}
        stroke={T}
        strokeWidth="46"
        strokeLinejoin="round"
      />
      <Rosto humor={humor} />
    </svg>
  );
}

/** Logo completo: o sol sorridente com raios. */
export function LogoSol({ tamanho = 40, titulo }: { tamanho?: number; titulo?: string }) {
  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="320 330 1290 1290"
      role={titulo ? "img" : undefined}
      aria-label={titulo}
      aria-hidden={titulo ? undefined : true}
      className="shrink-0"
    >
      <path d={CABECA} fill="#ffffff" stroke={T} strokeWidth="44" strokeLinejoin="round" />
      <Rosto humor="neutro" />
      {/* Raios na cor do texto: escuros no tema claro, claros no escuro (senão somem no fundo). */}
      <g fill="none" stroke="currentColor" strokeWidth="44" strokeLinecap="round">
        {RAIOS.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </svg>
  );
}

export function Logo({ tamanho = 34 }: { tamanho?: number }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <LogoSol tamanho={Math.round(tamanho * 1.35)} titulo="Marola" />
      <span className="font-mao text-2xl leading-none">marola</span>
    </span>
  );
}
