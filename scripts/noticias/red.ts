type Ajustes = {
  /** Milisegundos antes de abortar la descarga. */
  tiempo?: number;
  /** Si es verdadero, al llegar al límite devuelve lo leído en lugar de fallar (sirve para leer solo el <head>). */
  truncar?: boolean;
};

export async function descargarTexto(
  url: string,
  opciones: RequestInit,
  limite: number,
  solicitar: typeof fetch = fetch,
  { tiempo = 12_000, truncar = false }: Ajustes = {},
) {
  const respuesta = await solicitar(url, {
    ...opciones,
    redirect: 'error',
    signal: AbortSignal.timeout(tiempo),
  });

  if (!respuesta.ok || !respuesta.body || (!truncar && Number(respuesta.headers.get('content-length')) > limite)) {
    await respuesta.body?.cancel();
    throw new Error(`Respuesta no utilizable (HTTP ${respuesta.status}).`);
  }

  const lector = respuesta.body.getReader();
  const decodificador = new TextDecoder();
  const partes: string[] = [];
  let bytes = 0;

  try {
    while (true) {
      const { value, done } = await lector.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > limite) {
        if (!truncar) throw new Error('Respuesta demasiado grande.');
        partes.push(decodificador.decode(value.subarray(0, value.byteLength - (bytes - limite)), { stream: true }));
        break;
      }
      partes.push(decodificador.decode(value, { stream: true }));
    }
  } finally {
    await lector.cancel().catch(() => {});
    lector.releaseLock();
  }

  partes.push(decodificador.decode());
  return partes.join('');
}
