"use client";

import dynamic from "next/dynamic";

/** Leaflet só funciona no navegador: carregamos o mapa sem SSR. */
export const MapaPraias = dynamic(() => import("./MapaPraias"), {
  ssr: false,
  loading: () => (
    <div className="h-72 w-full rabisco animate-pulse bg-slate-100 dark:bg-slate-800" />
  ),
});

export const MapaEstacionamentos = dynamic(() => import("./MapaEstacionamentos"), {
  ssr: false,
  loading: () => (
    <div className="h-60 w-full rabisco animate-pulse bg-slate-100 dark:bg-slate-800" />
  ),
});
