import { useState } from 'react';
import { practicasFo19, validarPracticaFo19, type PracticaFo19 as Tipo } from '../../../lib/practica-fo19';

const formatoArrastre = 'text/fo19';

export default function PracticaFo19({ tipo }: { tipo: Tipo }) {
  const { titulo, instruccion, opciones, destinos } = practicasFo19[tipo];
  const [seleccion, setSeleccion] = useState<string[]>(() => destinos.map(() => ''));
  const [resultado, setResultado] = useState<boolean[]>();
  const opcionesDisponibles = Object.entries(opciones);

  function asignar(indice: number, opcion: string) {
    setSeleccion((anterior) => anterior.map((valor, posicion) => posicion === indice ? opcion : valor));
    setResultado(undefined);
  }

  return (
    <section aria-label={titulo} className="my-6 min-w-0 rounded-lg border border-borde bg-superficie p-4">
      <p className="m-0 font-semibold">{titulo}</p>
      <p className="mt-2 text-sm text-secundario">{instruccion}</p>
      <ul className="mt-3 flex list-none flex-wrap gap-2 p-0" aria-label="Opciones para arrastrar">
        {opcionesDisponibles.map(([opcion, texto]) => (
          <li key={opcion} draggable className="cursor-grab rounded-control border border-borde bg-fondo p-2 text-sm"
            onDragStart={(evento) => {
              evento.dataTransfer.setData(formatoArrastre, opcion);
              evento.dataTransfer.effectAllowed = 'copy';
            }}>
            {texto}
          </li>
        ))}
      </ul>
      <div className="mt-3 grid gap-2">
        {destinos.map(({ etiqueta }, indice) => (
          <label key={etiqueta} className="grid min-w-0 gap-1 rounded-control border border-borde p-2 text-sm"
            onDragOver={(evento) => {
              if (evento.dataTransfer.types.includes(formatoArrastre)) evento.preventDefault();
            }}
            onDrop={(evento) => {
              const opcion = evento.dataTransfer.getData(formatoArrastre);
              if (!Object.hasOwn(opciones, opcion)) return;
              evento.preventDefault();
              asignar(indice, opcion);
            }}>
            <span className="font-semibold">{etiqueta}</span>
            <select className="min-h-toque w-full rounded-control border border-borde-fuerte bg-fondo p-2"
              value={seleccion[indice]} onChange={(evento) => asignar(indice, evento.currentTarget.value)}>
              <option value="">Selecciona una opción</option>
              {opcionesDisponibles.map(([opcion, texto]) => <option key={opcion} value={opcion}>{texto}</option>)}
            </select>
            {resultado && <span>{resultado[indice] ? 'Correcto' : 'Revisa esta selección'}</span>}
          </label>
        ))}
      </div>
      <button type="button" className="mt-3 min-h-toque rounded-control bg-acento px-3 font-semibold text-sobre-acento"
        onClick={() => setResultado(validarPracticaFo19(tipo, seleccion))}>
        Comprobar
      </button>
      <p role="status" className="m-0 mt-2 text-sm">
        {resultado && `${resultado.filter(Boolean).length} de ${destinos.length} correctas.`}
      </p>
    </section>
  );
}
