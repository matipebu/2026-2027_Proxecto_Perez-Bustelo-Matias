import React from 'react';
import { Store } from 'lucide-react';

export default function PanelListaPuntos({
    puntos,
    onSeleccionarNegocio,
    onSeleccionarPunto,
}) {
    const puntosPesca = puntos.filter((m) => m.tipo === 'punto');

    return (
        <>
            <div
                onClick={onSeleccionarNegocio}
                className="flex shrink-0 cursor-pointer flex-col gap-2 rounded-md border-2 border-punto-seleccionado bg-blanco p-2.5 shadow-sm transition-colors hover:bg-fondo/50"
            >
                <h2 className="m-0 text-base leading-tight font-bold text-cabecera">
                    El Rincón del Pescador
                </h2>

                <span className="hidden items-start gap-2.5 md:flex">
                    <figure className="m-0 flex h-16 w-16 shrink-0 items-center justify-center rounded border border-borde-oscuro/20 bg-fondo">
                        <Store className="h-5 w-5 text-borde-oscuro/50" />
                    </figure>
                    <span className="flex w-full flex-col gap-1">
                        <p className="m-0 text-[11px] leading-tight text-borde-oscuro">
                            Cebo fresco y natural a diario: coreanos, langostino
                            y más.
                        </p>
                        <button
                            type="button"
                            className="mt-1 w-full cursor-pointer rounded border border-punto-seleccionado bg-transparent px-2 py-0.5 text-[11px] font-medium text-punto-seleccionado transition-colors hover:bg-punto-seleccionado hover:text-blanco"
                        >
                            Más info
                        </button>
                    </span>
                </span>
            </div>

            <div className="m-0 mt-1 flex min-h-0 flex-1 flex-col gap-0.5 px-1">
                <h3 className="m-0 text-lg font-bold text-cabecera">
                    Selecciona un punto
                </h3>
                <p className="m-0 text-[11px] leading-snug text-borde-oscuro">
                    Toca un punto en el mapa para ver las mareas, el tiempo y
                    mas información.
                </p>

                <h4 className="m-0 shrink-0 text-sm font-bold text-cabecera">
                    Mis puntos
                </h4>

                <ul className="m-0 flex flex-1 scrollbar-thin list-none flex-col gap-1.5 overflow-y-auto p-0 pr-1">
                    {puntosPesca.map((punto, index) => (
                        <li
                            key={punto.id}
                            onClick={() => onSeleccionarPunto(punto)}
                            className="flex shrink-0 cursor-pointer items-center gap-2.5 rounded border border-principal bg-blanco p-1.5 shadow-sm transition-colors hover:bg-principal/10"
                        >
                            <p className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cabecera text-[11px] font-bold text-blanco">
                                {index + 1}
                            </p>
                            <p className="m-0 flex flex-col">
                                <span className="mt-0.5 text-[13px] leading-none font-bold text-cabecera">
                                    {punto.nombre}
                                </span>
                                <span className="text-[9px] text-borde-oscuro/80">
                                    {punto.zona}
                                </span>
                            </p>
                        </li>
                    ))}
                </ul>
            </div>
        </>
    );
}
