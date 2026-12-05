export type ModoBoxSizing = 'content-box' | 'border-box';

export interface ParametrosCaja {
  anchoDeclarado: number; // px
  padding: number; // px (por lado)
  borde: number; // px (por lado)
  margen: number; // px (por lado)
  boxSizing: ModoBoxSizing;
}

export interface DimensionesCalculadas {
  anchoContenido: number;
  anchoVisible: number; // contenido + padding*2 + borde*2
  anchoTotalConMargen: number; // anchoVisible + margen*2
}

export function calcularDimensionesCaja(p: ParametrosCaja): DimensionesCalculadas {
  const extras = p.padding * 2 + p.borde * 2;

  if (p.boxSizing === 'border-box') {
    const anchoContenido = Math.max(0, p.anchoDeclarado - extras);
    const anchoVisible = Math.max(p.anchoDeclarado, extras);
    return {
      anchoContenido,
      anchoVisible,
      anchoTotalConMargen: anchoVisible + p.margen * 2,
    };
  }

  const anchoContenido = p.anchoDeclarado;
  const anchoVisible = p.anchoDeclarado + extras;
  return {
    anchoContenido,
    anchoVisible,
    anchoTotalConMargen: anchoVisible + p.margen * 2,
  };
}
