/**
 * Logo do Marola: o mascote, um sol de óculos escuros com bochechas (<LogoSol>), e <Logo> com o
 * wordmark. Desenho original em public/icone.svg.
 */

const T = "#111111";

/** Contorno do sol, levemente irregular, como se fosse feito à mão. */
const CORPO =
  "M554.9 377.0 C556.1 387.1 554.6 398.1 551.9 407.9 C549.1 417.7 543.2 426.9 538.5 435.9 C533.9 445.0 529.2 453.7 524.0 462.2 C518.7 470.6 513.6 479.4 507.0 486.6 C500.3 493.9 492.0 499.9 484.1 505.8 C476.2 511.7 467.7 516.2 459.5 522.0 C451.4 527.7 443.8 534.9 435.0 540.2 C426.2 545.6 416.5 551.9 406.5 554.1 C396.5 556.3 385.2 555.4 375.0 553.6 C364.8 551.9 355.0 546.8 345.3 543.5 C335.7 540.3 326.5 537.5 317.2 534.3 C307.8 531.0 298.0 528.7 289.2 524.2 C280.4 519.7 272.2 513.7 264.4 507.5 C256.7 501.2 250.0 493.9 242.8 486.8 C235.6 479.7 227.5 473.0 221.1 464.9 C214.8 456.9 208.1 447.9 204.9 438.3 C201.8 428.7 201.8 417.4 202.3 407.2 C202.7 396.9 206.2 386.8 207.5 377.0 C208.7 367.2 208.9 357.9 209.7 348.1 C210.5 338.4 209.8 327.9 212.1 318.3 C214.3 308.6 218.3 299.0 223.1 290.2 C227.9 281.4 234.5 273.5 240.8 265.5 C247.1 257.5 253.3 249.2 260.8 242.3 C268.3 235.4 276.6 228.3 285.8 224.1 C295.0 219.9 306.1 218.4 316.2 217.0 C326.2 215.5 336.4 216.5 346.2 215.3 C356.0 214.1 365.1 211.4 375.0 209.6 C384.9 207.9 395.5 204.5 405.7 204.8 C415.8 205.0 426.5 207.4 436.0 211.0 C445.6 214.6 454.3 220.8 462.9 226.3 C471.5 231.8 480.1 237.4 487.8 243.9 C495.4 250.5 503.3 257.5 509.0 265.7 C514.7 273.9 518.3 283.8 522.0 292.9 C525.8 302.1 527.7 311.6 531.4 320.6 C535.1 329.7 540.5 338.0 544.4 347.4 C548.3 356.8 553.7 366.9 554.9 377.0 Z";

const RAIOS = [
  "M366.0 161.2 Q379.2 137.9 380.4 115.1",
  "M493.3 201.9 Q514.4 194.4 525.4 180.3",
  "M559.3 268.5 Q586.0 268.1 606.2 257.6",
  "M598.7 396.2 Q615.8 410.9 633.4 413.5",
  "M568.0 486.4 Q581.7 509.3 600.9 521.5",
  "M474.4 579.0 Q470.4 601.0 477.1 617.6",
  "M384.0 608.8 Q370.8 632.1 369.6 654.9",
  "M256.7 568.1 Q235.6 575.6 224.6 589.7",
  "M190.7 501.5 Q164.0 501.9 143.8 512.4",
  "M151.3 373.8 Q134.2 359.1 116.6 356.5",
  "M182.0 283.6 Q168.3 260.7 149.1 248.5",
  "M275.6 191.0 Q279.6 169.0 272.9 152.4",
];

/** Lente dos óculos começando em x. */
const lente = (x: number) =>
  `M${x} 236 C${x} 227 ${x + 80} 227 ${x + 80} 236 C${x + 82} 266 ${x + 64} 286 ${x + 40} 286 C${x + 16} 286 ${x - 2} 266 ${x} 236 Z`;

/** Óculos escuros, levemente inclinados. */
function Oculos() {
  return (
    <g transform="rotate(-6 378 258)" strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d="M282 242 L248 234 M474 242 L508 234" stroke={T} strokeWidth="24" />
      <path d="M362 244 Q378 234 394 244" stroke={T} strokeWidth="24" />
      <path d={lente(282)} stroke={T} strokeWidth="26" fill="#24303a" />
      <path d={lente(394)} stroke={T} strokeWidth="26" fill="#24303a" />
      <path d="M300 250 L314 238 M304 268 L332 244" stroke="#ffffff" strokeWidth="6" />
      <path d="M412 250 L426 238 M416 268 L444 244" stroke="#ffffff" strokeWidth="6" />
    </g>
  );
}

/** O mascote: sol amarelo de óculos, com raios na cor do texto. */
export function LogoSol({ tamanho = 40, titulo }: { tamanho?: number; titulo?: string }) {
  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="95 95 560 560"
      role={titulo ? "img" : undefined}
      aria-label={titulo}
      aria-hidden={titulo ? undefined : true}
      className="shrink-0"
    >
      {/* Raios na cor do texto: escuros no tema claro, claros no escuro (senão somem no fundo). */}
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="15"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {RAIOS.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      <path d={CORPO} fill="#ffd23f" stroke={T} strokeWidth="16" strokeLinejoin="round" />
      <ellipse cx="275" cy="418" rx="26" ry="16" fill="#ff8c7a" />
      <ellipse cx="478" cy="414" rx="26" ry="16" fill="#ff8c7a" />
      <g fill="none" stroke={T} strokeWidth="14" strokeLinecap="round" strokeLinejoin="round">
        <path d="M288 368 Q314 394 340 366" />
        <path d="M412 364 Q438 392 464 362" />
        <path d="M382 378 C398 392 398 414 374 418" />
        <path d="M306 446 C334 508 432 512 458 440" />
        <path d="M296 440 Q302 446 312 444" />
        <path d="M452 434 Q458 442 468 440" />
      </g>
      <Oculos />
    </svg>
  );
}

/** Logo + wordmark "marola" (Bricolage Grotesque 800). */
export function Logo({ tamanho = 34 }: { tamanho?: number }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-ink dark:text-slate-100">
      <LogoSol tamanho={Math.round(tamanho * 1.77)} titulo="Marola" />
      <span className="titulo text-2xl leading-none">marola</span>
    </span>
  );
}
