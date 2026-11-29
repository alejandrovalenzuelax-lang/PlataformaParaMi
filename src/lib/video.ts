function aSegundos(tiempo: string) {
  if (!/^\d+:[0-5]\d$/.test(tiempo)) throw new Error('Usa minutos y segundos en formato m:ss.');
  const [minutos, segundos] = tiempo.split(':').map(Number);
  return minutos * 60 + segundos;
}

export function urlVideo(youtube: string, inicio: string, fin: string) {
  if (!/^[A-Za-z0-9_-]{11}$/.test(youtube)) throw new Error('El ID de YouTube debe tener 11 caracteres.');
  const desde = aSegundos(inicio);
  const hasta = aSegundos(fin);
  if (!Number.isSafeInteger(hasta) || hasta <= desde) throw new Error('El final debe estar después del inicio.');

  const url = new URL(`https://www.youtube-nocookie.com/embed/${youtube}`);
  url.search = new URLSearchParams({ start: String(desde), end: String(hasta), autoplay: '1' }).toString();
  return url.href;
}
