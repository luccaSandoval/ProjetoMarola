"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * <img> que some (junto com `extras`, ex.: crédito) se a foto não carregar — fonte fora do ar,
 * limite de acesso… — deixando aparecer o que estiver por baixo (no app, a ilustração da praia).
 * Também cobre a falha que acontece antes de o React "hidratar" a página.
 */
export function ImagemSegura({
  extras,
  ...props
}: React.ImgHTMLAttributes<HTMLImageElement> & { extras?: ReactNode }) {
  const [falhou, setFalhou] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) setFalhou(true);
  }, []);

  if (falhou) return null;
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- fotos externas (Commons); alt vem nas props */}
      <img ref={ref} {...props} onError={() => setFalhou(true)} />
      {extras}
    </>
  );
}
