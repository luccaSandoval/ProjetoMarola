"use client";

import { useLocal } from "@/lib/aparelho";
import { estimarCarro, fmtCarro } from "@/lib/geo";

/**
 * Distância e tempo de carro até a praia, calculados no aparelho a partir do local aproximado
 * guardado nele. Sem local, não mostra nada.
 */
export function Distancia({
  lat,
  lng,
  antes = "",
  depois = "",
  soKm = false,
  semLocal = null,
  className,
}: {
  lat: number;
  lng: number;
  antes?: string;
  depois?: string;
  /** Só "14 km" (para listas). */
  soKm?: boolean;
  /** O que mostrar sem localização (padrão: nada). */
  semLocal?: string | null;
  className?: string;
}) {
  const local = useLocal();
  if (!local) return semLocal;
  const carro = estimarCarro(local, { lat, lng });
  return (
    <span className={className}>
      {antes}
      {soKm ? `${Math.max(1, Math.round(carro.km))} km` : fmtCarro(carro)}
      {depois}
    </span>
  );
}
