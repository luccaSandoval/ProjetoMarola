"use client";

import "leaflet/dist/leaflet.css";
import { useEffect } from "react";
import { AttributionControl, MapContainer, Marker, useMap, useMapEvents } from "react-leaflet";
import { FundoMapa } from "./FundoMapa";
import { iconeEstacionamento, iconePraia } from "./marcadores";

export interface MarcadorPraia {
  slug: string;
  nome: string;
  lat: number;
  lng: number;
  nota: number;
  cheia: boolean;
}

/** Nomes nos pinos só a partir do zoom 13 (antes disso eles se sobrepõem); o pino ativo sempre mostra. */
const ZOOM_NOMES = 13;

function Enquadrar({ praias }: { praias: MarcadorPraia[] }) {
  const map = useMap();
  // Reenquadra quando muda o conjunto de praias (busca e filtros), não a cada render.
  const chave = praias.map((p) => p.slug).join(",");
  useEffect(() => {
    if (praias.length === 0) return;
    // Folga embaixo para o painel da praia e no alto para a busca e os filtros.
    map.whenReady(() => {
      map.invalidateSize();
      map.fitBounds(
        praias.map((p) => [p.lat, p.lng] as [number, number]),
        { paddingTopLeft: [24, 150], paddingBottomRight: [24, 290], maxZoom: 13 },
      );
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, chave]);
  const aplicar = () => {
    map.getContainer().classList.toggle("mostrar-nomes", map.getZoom() >= ZOOM_NOMES);
  };
  useMapEvents({ zoomend: aplicar, load: aplicar });
  useEffect(aplicar);
  return null;
}

/** Mapa do litoral com um pino por praia. Tocar num pino seleciona a praia. */
export interface MarcadorEstacionamento {
  id: string;
  nome: string;
  lat: number;
  lng: number;
  nivel: "tem_vaga" | "pouca_vaga" | "lotado";
}

export default function MapaPraias({
  praias,
  selecionada,
  aoSelecionar,
  estacionamentos = [],
  estacionamentoSelecionado = null,
  aoSelecionarEstacionamento,
}: {
  praias: MarcadorPraia[];
  selecionada: string | null;
  aoSelecionar: (slug: string) => void;
  estacionamentos?: MarcadorEstacionamento[];
  estacionamentoSelecionado?: string | null;
  aoSelecionarEstacionamento?: (id: string) => void;
}) {
  return (
    <MapContainer
      center={[-23.42, -45.07]}
      zoom={11}
      zoomControl={false}
      zoomSnap={0.25}
      className="h-full w-full"
      attributionControl={false}
    >
      {/* Créditos no alto: o painel da praia cobre a parte de baixo do mapa. */}
      <AttributionControl position="topright" prefix={false} />
      <FundoMapa />
      <Enquadrar praias={praias} />
      {praias.map((p) => (
        <Marker
          key={p.slug}
          position={[p.lat, p.lng]}
          icon={iconePraia(p, p.slug === selecionada)}
          zIndexOffset={p.slug === selecionada ? 1000 : 0}
          title={p.nome}
          keyboard
          eventHandlers={{ click: () => aoSelecionar(p.slug) }}
        />
      ))}
      {estacionamentos.map((e) => (
        <Marker
          key={e.id}
          position={[e.lat, e.lng]}
          icon={iconeEstacionamento(e.nivel, undefined, e.id === estacionamentoSelecionado)}
          zIndexOffset={e.id === estacionamentoSelecionado ? 1100 : -100}
          title={`Estacionamento: ${e.nome}`}
          keyboard
          eventHandlers={{ click: () => aoSelecionarEstacionamento?.(e.id) }}
        />
      ))}
    </MapContainer>
  );
}
