/** Flor de hibisco chapada — detalhe decorativo (como na referência). */
export function Hibisco({
  tamanho = 28,
  className = "",
}: {
  tamanho?: number;
  className?: string;
}) {
  const petala = "M24 24 C 14 18 12 6 20 4 C 26 3 28 12 24 24 Z";
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 48 48" aria-hidden className={className}>
      <g fill="#f07f5f">
        {[0, 72, 144, 216, 288].map((r) => (
          <path key={r} d={petala} transform={`rotate(${r} 24 24)`} />
        ))}
      </g>
      <g fill="#f6a58e" opacity="0.8">
        {[36, 108, 180, 252, 324].map((r) => (
          <path
            key={r}
            d="M24 24 C 20 18 20 12 24 10 C 27 12 27 18 24 24 Z"
            transform={`rotate(${r} 24 24)`}
          />
        ))}
      </g>
      <circle cx="24" cy="24" r="3.5" fill="#f6c453" />
      <path d="M24 24 L 33 33" stroke="#f6c453" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="33.5" cy="33.5" r="1.8" fill="#f6c453" />
    </svg>
  );
}
