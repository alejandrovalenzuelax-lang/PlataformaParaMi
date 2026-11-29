const zona = 'America/Mexico_City';
const calendario = new Intl.DateTimeFormat('sv-SE', { timeZone: zona, dateStyle: 'short' });
const dia = 24 * 60 * 60 * 1000;

export function diasHasta(fecha: string, ahora = new Date()) {
  return (Date.parse(fecha) - Date.parse(calendario.format(ahora))) / dia;
}
