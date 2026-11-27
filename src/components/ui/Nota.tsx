export function corNota(nota: number) {
  if (nota >= 7.5) return "bg-emerald-600 text-white";
  if (nota >= 5) return "bg-amber-500 text-slate-900";
  return "bg-rose-600 text-white";
}

export function Nota({ nota, grande = false }: { nota: number; grande?: boolean }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold tabular-nums ${corNota(nota)} ${grande ? "h-16 w-16 text-2xl" : "h-11 w-11 text-base"}`}
      aria-label={`Nota ${nota.toFixed(1)} de 10`}
    >
      {nota.toFixed(1).replace(".", ",")}
    </span>
  );
}
