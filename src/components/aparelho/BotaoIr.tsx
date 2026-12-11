"use client";

import { Traco } from "@/components/ui/Tracos";
import { useAppNavegacao, useLocal } from "@/lib/aparelho";
import { estimarCarro } from "@/lib/geo";
import { linkNavegacao, ROTULO_APP } from "@/lib/preferencias";

/** "Ir agora · 18 min": abre a rota no app escolhido no Perfil (Google Maps por padrão). */
export function BotaoIr({
  lat,
  lng,
  rotulo = "Ir agora",
  className = "",
  tamanhoIcone = 18,
}: {
  lat: number;
  lng: number;
  rotulo?: string;
  className?: string;
  tamanhoIcone?: number;
}) {
  const app = useAppNavegacao();
  const local = useLocal();
  const min = local ? estimarCarro(local, { lat, lng }).minutos : null;
  return (
    <a
      href={linkNavegacao(app, lat, lng)}
      target="_blank"
      rel="noreferrer"
      title={`Abrir rota no ${ROTULO_APP[app]}`}
      className={className}
    >
      <Traco nome="ir" tamanho={tamanhoIcone} />
      {rotulo}
      {min !== null && ` · ${min} min`}
    </a>
  );
}
