/**
 * Mascote do Marola (mesmo desenho do ícone): rosto com contorno de traço feito à mão,
 * bochechas rosadas com dois risquinhos brancos. O humor acompanha a nota:
 * feliz (≥ 7,5) rindo com olhos fechados · ok (≥ 5) · triste (< 5). "neutro" = logo.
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

/** Contorno levemente irregular (traço à mão), em coordenadas 512×512. */
const CONTORNO =
  "M437.8 258.0 C438.3 264.2 438.3 270.6 437.6 276.8 C436.9 283.0 435.3 289.2 433.7 295.2 C432.1 301.2 429.9 307.1 427.8 313.0 C425.8 318.9 423.7 324.7 421.2 330.5 C418.8 336.2 416.4 342.0 413.3 347.4 C410.2 352.9 406.6 358.1 402.7 363.0 C398.8 367.9 394.3 372.4 389.8 376.7 C385.3 381.0 380.5 385.0 375.6 388.9 C370.7 392.7 365.8 396.5 360.6 399.8 C355.4 403.1 349.9 406.1 344.3 408.7 C338.7 411.2 332.7 413.1 326.9 414.9 C321.1 416.7 315.1 418.0 309.3 419.5 C303.4 421.0 297.7 422.6 291.8 424.0 C286.0 425.4 280.1 427.0 274.1 427.9 C268.2 428.9 262.1 429.6 256.0 429.7 C249.9 429.8 243.8 429.3 237.8 428.6 C231.8 427.8 225.8 426.7 219.9 425.4 C213.9 424.2 208.0 422.9 202.2 421.1 C196.4 419.4 190.6 417.4 185.1 414.9 C179.6 412.4 174.2 409.4 169.1 406.2 C164.0 403.0 159.2 399.4 154.4 395.8 C149.5 392.3 144.7 388.7 140.0 384.9 C135.3 381.2 130.4 377.5 126.0 373.3 C121.6 369.2 117.3 364.7 113.6 359.9 C109.9 355.1 106.8 349.8 104.0 344.4 C101.2 339.1 98.9 333.4 96.7 327.9 C94.4 322.3 92.3 316.7 90.5 311.0 C88.6 305.3 86.9 299.5 85.6 293.7 C84.4 287.8 83.5 281.9 83.0 275.9 C82.4 270.0 82.4 264.0 82.3 258.0 C82.2 252.0 82.3 246.1 82.4 240.0 C82.5 234.0 82.4 227.9 83.0 221.8 C83.5 215.7 84.2 209.5 85.7 203.5 C87.2 197.5 89.4 191.7 91.9 186.0 C94.4 180.4 97.6 175.0 100.7 169.7 C103.8 164.3 107.2 159.1 110.7 154.0 C114.2 148.9 117.8 143.8 121.8 139.0 C125.8 134.2 130.2 129.6 134.8 125.4 C139.5 121.2 144.6 117.5 149.7 113.9 C154.8 110.3 160.2 107.0 165.6 103.8 C171.0 100.6 176.5 97.3 182.2 94.7 C187.9 92.0 193.8 89.5 199.9 87.8 C205.9 86.2 212.3 85.2 218.6 84.7 C224.9 84.1 231.3 84.5 237.5 84.8 C243.8 85.1 249.9 85.8 256.0 86.4 C262.1 87.1 268.1 87.7 274.1 88.8 C280.0 89.8 285.9 91.0 291.7 92.6 C297.4 94.3 303.1 96.4 308.6 98.6 C314.1 100.8 319.4 103.3 324.8 105.8 C330.1 108.3 335.5 110.8 340.7 113.6 C345.9 116.3 351.1 119.1 356.0 122.4 C360.8 125.8 365.5 129.5 369.8 133.6 C374.0 137.6 377.8 142.1 381.7 146.5 C385.6 150.9 389.1 155.5 392.9 160.0 C396.6 164.6 400.5 169.0 404.2 173.7 C407.8 178.5 411.6 183.3 414.8 188.4 C418.0 193.5 420.8 198.9 423.3 204.4 C425.8 210.0 427.8 215.8 429.8 221.6 C431.7 227.5 433.4 233.4 434.7 239.5 C436.1 245.6 437.4 251.8 437.8 258.0 Z";

const T = "#141414";

function Rindo() {
  return (
    <>
      <g fill="none" stroke={T} strokeWidth="16" strokeLinecap="round">
        <path d="M168 251 Q 168 214 197 214 Q 226 214 226 251" />
        <path d="M286 251 Q 286 214 315 214 Q 344 214 344 251" />
      </g>
      <path
        d="M207 283 H 305 Q 314 283 314 292 Q 314 352 256 352 Q 198 352 198 292 Q 198 283 207 283 Z"
        fill={T}
      />
      <path d="M223 330 Q 256 300 289 330 Q 275 344 256 344 Q 237 344 223 330 Z" fill="#f4a1aa" />
    </>
  );
}

function Olhos() {
  return (
    <g fill={T}>
      <circle cx="197" cy="236" r="17" />
      <circle cx="315" cy="236" r="17" />
    </g>
  );
}

export function Carinha({
  humor = "neutro",
  tamanho = 44,
  titulo,
}: {
  humor?: Humor;
  tamanho?: number;
  titulo?: string;
}) {
  const id = `bochecha-${humor}`;
  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="70 70 372 372"
      role={titulo ? "img" : undefined}
      aria-label={titulo}
      aria-hidden={titulo ? undefined : true}
      className="shrink-0"
    >
      <defs>
        <radialGradient id={id} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#f7a1ae" stopOpacity="0.95" />
          <stop offset="0.6" stopColor="#f9b6c0" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fcd3d9" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path
        d={CONTORNO}
        fill={PREENCHIMENTO[humor]}
        stroke={T}
        strokeWidth="18"
        strokeLinejoin="round"
      />
      <ellipse cx="160" cy="292" rx="58" ry="40" fill={`url(#${id})`} />
      <ellipse cx="352" cy="292" rx="58" ry="40" fill={`url(#${id})`} />
      <g stroke="#ffffff" strokeWidth="11" strokeLinecap="round">
        <path d="M128 285 L 176 276" />
        <path d="M132 307 L 178 299" />
        <path d="M336 276 L 384 285" />
        <path d="M334 299 L 380 307" />
      </g>
      {(humor === "feliz" || humor === "neutro") && <Rindo />}
      {humor === "ok" && (
        <>
          <Olhos />
          <path
            d="M222 318 Q 256 326 290 318"
            fill="none"
            stroke={T}
            strokeWidth="14"
            strokeLinecap="round"
          />
        </>
      )}
      {humor === "triste" && (
        <>
          <Olhos />
          <path
            d="M218 334 Q 256 296 294 334"
            fill="none"
            stroke={T}
            strokeWidth="14"
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  );
}

export function Logo({ tamanho = 34 }: { tamanho?: number }) {
  return (
    <span className="inline-flex items-center gap-2">
      <Carinha tamanho={tamanho} titulo="Marola" />
      <span className="font-mao text-2xl leading-none">marola</span>
    </span>
  );
}
