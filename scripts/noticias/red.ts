export async function descargarTexto(
  url: string,
  opciones: RequestInit,
  limite: number,
  solicitar: typeof fetch = fetch,
) {
  const respuesta = await solicitar(url, {
    ...opciones,
    redirect: 'error',
    signal: AbortSignal.timeout(12_000),
  });

  if (!respuesta.ok || !respuesta.body || Number(respuesta.headers.get('content-length')) > limite) {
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
      if (bytes > limite) throw new Error('Respuesta demasiado grande.');
      partes.push(decodificador.decode(value, { stream: true }));
    }
  } finally {
    await lector.cancel().catch(() => {});
    lector.releaseLock();
  }

  partes.push(decodificador.decode());
  return partes.join('');
}
