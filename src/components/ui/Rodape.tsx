export function Rodape() {
  return (
    <footer className="mx-auto w-full max-w-xl px-4 pb-8 pt-4 text-xs text-slate-500">
      <p>
        Dados: previsão do mar e do tempo por{" "}
        <a className="underline" href="https://open-meteo.com/" target="_blank" rel="noreferrer">
          Open-Meteo.com
        </a>{" "}
        (CC BY 4.0) · balneabilidade:{" "}
        <a
          className="underline"
          href="https://cetesb.sp.gov.br/praias/"
          target="_blank"
          rel="noreferrer"
        >
          CETESB
        </a>{" "}
        · mapas e estacionamentos ©{" "}
        <a
          className="underline"
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noreferrer"
        >
          contribuidores do OpenStreetMap
        </a>
        .
      </p>
      <p className="mt-1">
        As notas são estimativas automáticas. Sempre respeite a sinalização e os guarda-vidas.
      </p>
    </footer>
  );
}
