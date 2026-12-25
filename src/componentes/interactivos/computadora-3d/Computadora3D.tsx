import { useEffect, useRef, useState } from 'react';
import { usarReducirMovimiento } from '../usarReducirMovimiento';
import {
  obtenerPartePorId,
  PARTES_COMPUTADORA,
  posicionActualParte,
  type IdPartePc,
} from './logica';

export function Computadora3D() {
  const [seleccionada, setSeleccionada] = useState<IdPartePc>('cpu');
  const [explotada, setExplotada] = useState(false);
  const [forzar2D, setForzar2D] = useState(false);
  const [errorWebgl, setErrorWebgl] = useState(false);

  const reducirMovimiento = usarReducirMovimiento();
  const modo2D = reducirMovimiento || forzar2D || errorWebgl;

  const lienzoRef = useRef<HTMLDivElement>(null);
  const seleccionadaRef = useRef<IdPartePc>(seleccionada);
  const explotadaRef = useRef<boolean>(explotada);

  seleccionadaRef.current = seleccionada;
  explotadaRef.current = explotada;

  useEffect(() => {
    if (modo2D || !lienzoRef.current) return;

    let cancelado = false;
    let limpiar: (() => void) | undefined;

    const iniciarEscena = async () => {
      try {
        const THREE = await import('three');
        const { OrbitControls } = await import('three/addons/controls/OrbitControls.js');
        if (cancelado || !lienzoRef.current) return;

        const contenedor = lienzoRef.current;
        const ancho = contenedor.clientWidth || 480;
        const alto = 320;

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(ancho, alto);
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        contenedor.innerHTML = '';
        contenedor.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(45, ancho / alto, 0.1, 100);
        camera.position.set(4.8, 3.8, 5.4);

        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.08;
        controls.minDistance = 3;
        controls.maxDistance = 12;
        controls.maxPolarAngle = Math.PI / 2.05;

        const leerColorToken = (token: string) => {
          const valor = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
          return new THREE.Color(valor || undefined);
        };
        let colorResalte = leerColorToken('--color-acento');
        const colorSinResalte = new THREE.Color(0, 0, 0);

        const luzDir = new THREE.DirectionalLight(new THREE.Color(1, 1, 1), 2.2);
        luzDir.position.set(5, 8, 6);
        scene.add(luzDir);
        scene.add(new THREE.AmbientLight(new THREE.Color(1, 1, 1), 0.75));

        const mallas = new Map<IdPartePc, import('three').Mesh>();
        const objetosRay: import('three').Object3D[] = [];

        for (const parte of PARTES_COMPUTADORA) {
          const geom = new THREE.BoxGeometry(...parte.dimensiones);
          const mat = new THREE.MeshStandardMaterial({
            color: leerColorToken(parte.tokenColor),
            roughness: 0.45,
            metalness: 0.15,
          });
          const mesh = new THREE.Mesh(geom, mat);
          mesh.position.set(...posicionActualParte(parte, explotadaRef.current));
          mesh.userData.idParte = parte.id;
          scene.add(mesh);
          mallas.set(parte.id, mesh);
          objetosRay.push(mesh);
        }

        const sincronizarTema = () => {
          colorResalte = leerColorToken('--color-acento');
          for (const parte of PARTES_COMPUTADORA) {
            const mesh = mallas.get(parte.id);
            if (!mesh) continue;
            const mat = mesh.material as import('three').MeshStandardMaterial;
            mat.color.copy(leerColorToken(parte.tokenColor));
          }
        };

        const observadorTema = new MutationObserver(sincronizarTema);
        observadorTema.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ['data-tema'],
        });
        const mediaOscuro = window.matchMedia('(prefers-color-scheme: dark)');
        mediaOscuro.addEventListener('change', sincronizarTema);

        const raycaster = new THREE.Raycaster();
        const puntero = new THREE.Vector2();

        const alHacerClic = (evento: PointerEvent) => {
          const rect = renderer.domElement.getBoundingClientRect();
          puntero.x = ((evento.clientX - rect.left) / rect.width) * 2 - 1;
          puntero.y = -((evento.clientY - rect.top) / rect.height) * 2 + 1;
          raycaster.setFromCamera(puntero, camera);
          const impactos = raycaster.intersectObjects(objetosRay);
          if (impactos.length > 0) {
            const id = impactos[0].object.userData.idParte as IdPartePc | undefined;
            if (id) setSeleccionada(id);
          }
        };

        renderer.domElement.addEventListener('pointerdown', alHacerClic);

        const alRedimensionar = () => {
          if (!contenedor) return;
          const w = contenedor.clientWidth || 480;
          camera.aspect = w / alto;
          camera.updateProjectionMatrix();
          renderer.setSize(w, alto);
        };
        window.addEventListener('resize', alRedimensionar);

        const timer = new THREE.Timer();
        timer.connect(document);

        const objetivo = new THREE.Vector3();
        renderer.setAnimationLoop(() => {
          timer.update();
          const dt = Math.min(timer.getDelta(), 0.1);
          const factor = 1 - Math.exp(-8 * dt);

          for (const parte of PARTES_COMPUTADORA) {
            const mesh = mallas.get(parte.id);
            if (!mesh) continue;
            const [tx, ty, tz] = posicionActualParte(parte, explotadaRef.current);
            objetivo.set(tx, ty, tz);
            mesh.position.lerp(objetivo, factor);

            const mat = mesh.material as import('three').MeshStandardMaterial;
            const esActiva = parte.id === seleccionadaRef.current;
            mat.emissive.copy(esActiva ? colorResalte : colorSinResalte);
            mat.emissiveIntensity = esActiva ? 0.35 : 0;
          }

          controls.update();
          renderer.render(scene, camera);
        });

        limpiar = () => {
          observadorTema.disconnect();
          mediaOscuro.removeEventListener('change', sincronizarTema);
          renderer.setAnimationLoop(null);
          timer.dispose();
          controls.dispose();
          window.removeEventListener('resize', alRedimensionar);
          renderer.domElement.removeEventListener('pointerdown', alHacerClic);
          for (const mesh of mallas.values()) {
            mesh.geometry.dispose();
            (mesh.material as import('three').Material).dispose();
            scene.remove(mesh);
          }
          renderer.dispose();
          renderer.forceContextLoss();
        };
      } catch {
        if (!cancelado) setErrorWebgl(true);
      }
    };

    iniciarEscena();

    return () => {
      cancelado = true;
      limpiar?.();
    };
  }, [modo2D]);

  const infoActual = obtenerPartePorId(seleccionada);

  return (
    <section
      aria-label="Modelo 3D de las partes de una computadora"
      className="rounded-xl border border-borde bg-superficie p-4 sm:p-5"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-borde pb-3">
        <div>
          <h3 className="text-lg font-semibold text-texto">Partes de una computadora (3D)</h3>
          <p className="text-sm text-secundario">
            Selecciona cualquier componente en el modelo o con los botones para explorar su función.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {!modo2D && (
            <button
              type="button"
              aria-pressed={explotada}
              onClick={() => setExplotada((e) => !e)}
              className="min-h-toque rounded-control border border-acento bg-seleccion px-3 text-xs font-semibold text-acento sm:text-sm"
            >
              {explotada ? 'Vista ensamblada' : 'Vista explotada'}
            </button>
          )}
          {!reducirMovimiento && !errorWebgl && (
            <button
              type="button"
              aria-pressed={forzar2D}
              onClick={() => setForzar2D((v) => !v)}
              className="min-h-toque rounded-control border border-borde bg-fondo px-3 text-xs font-medium text-texto sm:text-sm"
            >
              {forzar2D ? 'Ver modelo 3D' : 'Esquema 2D sin movimiento'}
            </button>
          )}
        </div>
      </div>

      {/* Selector accesible por teclado */}
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Componentes de la computadora">
        {PARTES_COMPUTADORA.map((parte) => {
          const activa = parte.id === seleccionada;
          return (
            <button
              key={parte.id}
              type="button"
              aria-pressed={activa}
              onClick={() => setSeleccionada(parte.id)}
              className={`min-h-toque rounded-control border px-3 text-xs font-semibold ${
                activa
                  ? 'border-acento bg-seleccion text-acento'
                  : 'border-borde bg-fondo text-secundario hover:bg-seleccion'
              }`}
            >
              {parte.nombre}
            </button>
          );
        })}
      </div>

      {/* Escena 3D o esquema 2D sin movimiento */}
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr] lg:items-start">
        {modo2D ? (
          <div className="rounded-lg border border-borde bg-fondo p-4">
            <p className="mb-3 text-xs font-medium text-secundario">
              {reducirMovimiento
                ? 'Esquema estático 2D (Reducir movimiento activo)'
                : errorWebgl
                  ? 'Esquema 2D (WebGL no disponible en este dispositivo)'
                  : 'Esquema 2D sin movimiento'}
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {PARTES_COMPUTADORA.map((parte) => {
                const activa = parte.id === seleccionada;
                return (
                  <button
                    key={parte.id}
                    type="button"
                    onClick={() => setSeleccionada(parte.id)}
                    className={`min-h-toque rounded-control border p-3 text-left ${
                      activa ? 'border-acento bg-seleccion text-acento' : 'border-borde bg-superficie text-texto'
                    }`}
                  >
                    <span className="mb-1.5 inline-block rounded-control bg-seleccion px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-acento">
                      {parte.id}
                    </span>
                    <div className="text-xs font-semibold">{parte.nombre}</div>
                    <div className="text-[11px] text-secundario">{parte.rolCorto}</div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-borde bg-fondo">
            <div ref={lienzoRef} className="h-[320px] w-full" aria-label="Lienzo 3D interactivo; arrastra para rotar" />
            <p className="border-t border-borde px-3 py-1.5 text-xs text-secundario">
              Arrastra para rotar, pellizca o usa la rueda para acercar, y haz clic en una pieza para inspeccionarla.
            </p>
          </div>
        )}

        {/* Ficha del componente seleccionado */}
        <article aria-live="polite" className="rounded-lg border border-borde bg-fondo p-4">
          <div className="flex items-center gap-2">
            <span className="rounded-control bg-seleccion px-2 py-0.5 font-mono text-xs font-semibold uppercase text-acento">
              {infoActual.id}
            </span>
            <h4 className="text-base font-semibold text-texto">{infoActual.nombre}</h4>
          </div>
          <p className="mt-1 text-xs font-medium text-acento">{infoActual.rolCorto}</p>
          <p className="mt-2 text-sm leading-relaxed text-texto">{infoActual.descripcion}</p>
          <div className="mt-3 rounded-control border border-borde bg-superficie px-3 py-2 text-xs">
            <span className="font-medium text-secundario">Conexión: </span>
            <span className="font-mono text-texto">{infoActual.bus}</span>
          </div>
        </article>
      </div>
    </section>
  );
}
