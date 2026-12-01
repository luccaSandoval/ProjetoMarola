"use client";

import "leaflet/dist/leaflet.css";
import { FundoMapa } from "./FundoMapa";
import Link from "next/link";
import { MapContainer, Marker, Popup, Tooltip } from "react-leaflet";
import { iconePraia } from "./marcadores";
import { notaParaEstrelas, rotuloEstrelas, textoEstrelas } from "@/lib/estrelas";

export interface MarcadorPraia {
  slug: string;
  nome: string;
  lat: number;
  lng: number;
  nota: number;
}

export default function MapaPraias({
  praias,
  perfil,
}: {
  praias: MarcadorPraia[];
  perfil: string;
}) {
  return (
    <MapContainer
      center={[-23.44, -45.03]}
      zoom={11}
      scrollWheelZoom={false}
      className="h-72 w-full"
      attributionControl
    >
      <FundoMapa />
      {praias.map((p) => (
        <Marker key={p.slug} position={[p.lat, p.lng]} icon={iconePraia(p.nota)}>
          <Tooltip direction="top">{`${p.nome} · ${textoEstrelas(notaParaEstrelas(p.nota))}`}</Tooltip>
          <Popup>
            <strong>{p.nome}</strong>
            <br />
            {textoEstrelas(notaParaEstrelas(p.nota))} ({rotuloEstrelas(notaParaEstrelas(p.nota))})
            <br />
            <Link href={`/praia/${p.slug}?perfil=${perfil}`}>Ver detalhes →</Link>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
