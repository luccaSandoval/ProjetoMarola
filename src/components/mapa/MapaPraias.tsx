"use client";

import "leaflet/dist/leaflet.css";
import Link from "next/link";
import { CircleMarker, MapContainer, Popup, TileLayer, Tooltip } from "react-leaflet";

export interface MarcadorPraia {
  slug: string;
  nome: string;
  lat: number;
  lng: number;
  nota: number;
}

const cor = (n: number) => (n >= 7.5 ? "#059669" : n >= 5 ? "#f59e0b" : "#e11d48");

const TILE =
  process.env.NEXT_PUBLIC_MAP_TILE_URL || "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const ATRIB =
  process.env.NEXT_PUBLIC_MAP_ATTRIBUTION ||
  '&copy; <a href="https://www.openstreetmap.org/copyright">contribuidores do OpenStreetMap</a>';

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
      className="h-72 w-full rounded-xl"
      attributionControl
    >
      <TileLayer url={TILE} attribution={ATRIB} />
      {praias.map((p) => (
        <CircleMarker
          key={p.slug}
          center={[p.lat, p.lng]}
          radius={10}
          pathOptions={{ color: "#fff", weight: 2, fillColor: cor(p.nota), fillOpacity: 0.95 }}
        >
          <Tooltip direction="top">{`${p.nome} · ${p.nota.toFixed(1).replace(".", ",")}`}</Tooltip>
          <Popup>
            <strong>{p.nome}</strong>
            <br />
            Nota {p.nota.toFixed(1).replace(".", ",")}
            <br />
            <Link href={`/praia/${p.slug}?perfil=${perfil}`}>Ver detalhes →</Link>
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
