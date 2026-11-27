import React from 'react';
import { Link } from '@inertiajs/react';

export default function PanelDetallePunto({
    punto,
    onCerrar,
    onEditar,
    onEliminar,
}) {
    return (
        <article className="relative flex h-full scrollbar-thin flex-col gap-6 overflow-y-auto p-1">
            <button
                type="button"
                onClick={onCerrar}
                className="absolute top-0 right-0 cursor-pointer border-none bg-transparent p-1 text-borde-oscuro hover:text-cabecera"
            >
                ✕
            </button>

            <div>
                <h2 className="m-0 pr-6 text-2xl font-bold text-cabecera">
                    {punto.nombre}
                </h2>
                <p className="m-0 mt-1 text-xs text-borde-oscuro">
                    {punto.zona}
                    {punto.coords?.[0] != null && punto.coords?.[1] != null
                        ? ` - ${Number(punto.coords[0]).toFixed(4)}º N, ${Number(punto.coords[1]).toFixed(4)}º W`
                        : ''}
                </p>
            </div>

            <div className="m-0 flex flex-col gap-3 p-0">
                <h3 className="m-0 text-base font-bold text-cabecera">
                    Mareas
                </h3>
                <ul className="m-0 flex list-none flex-col gap-2 p-0">
                    <li className="flex items-center justify-between border-b border-borde-oscuro/10 pb-1 text-[13px] text-borde-oscuro">
                        <span>Pleamar</span>{' '}
                        <span className="font-medium">07:42 - 3,6m</span>
                    </li>
                    <li className="flex items-center justify-between border-b border-borde-oscuro/10 pb-1 text-[13px] text-borde-oscuro">
                        <span>Bajamar</span>{' '}
                        <span className="font-medium">13:58 - 0,6m</span>
                    </li>
                    <li className="flex items-center justify-between border-b border-borde-oscuro/10 pb-1 text-[13px] text-borde-oscuro">
                        <span>Pleamar</span>{' '}
                        <span className="font-medium">20:05 - 3,4m</span>
                    </li>
                </ul>

                <div className="m-0 mt-2 flex flex-col gap-3 p-0">
                    <h3 className="m-0 text-base font-bold text-cabecera">
                        Tiempo
                    </h3>
                    <div className="flex w-full gap-2">
                        <p className="m-0 flex flex-1 flex-col items-center justify-center rounded bg-[#f5e6e1] p-2">
                            <span className="text-lg leading-none font-bold text-cabecera">
                                {punto.temp} ºC
                            </span>
                            <span className="mt-1 text-[10px] text-borde-oscuro uppercase">
                                Temperatura
                            </span>
                        </p>
                        <p className="m-0 flex flex-1 flex-col items-center justify-center rounded bg-[#f5e6e1] p-2">
                            <span className="text-lg leading-none font-bold text-cabecera">
                                {punto.viento}
                            </span>
                            <span className="mt-1 text-center text-[10px] text-borde-oscuro uppercase">
                                Viento km/h
                            </span>
                        </p>
                        <p className="m-0 flex flex-1 flex-col items-center justify-center rounded bg-[#f5e6e1] p-2">
                            <span className="text-lg leading-none font-bold text-cabecera">
                                {punto.olas}
                            </span>
                            <span className="mt-1 text-[10px] text-borde-oscuro uppercase">
                                Olas
                            </span>
                        </p>
                    </div>
                </div>
            </div>

            <div className="m-0 mt-auto flex flex-col gap-2.5 p-0 pt-4">
                <button
                    type="button"
                    onClick={() => onEditar(punto)}
                    className="w-full cursor-pointer rounded border-none bg-principal py-2.5 text-center text-sm font-medium text-blanco shadow-sm transition-colors hover:bg-cabecera"
                >
                    Editar punto
                </button>
                <Link
                    href={`/capturas/crear?punto=${punto.id}`}
                    className="w-full rounded bg-cabecera py-2.5 text-center text-sm font-medium text-blanco shadow-sm transition-colors hover:bg-principal"
                >
                    Añadir Captura
                </Link>
                <Link
                    href={`/capturas?punto=${punto.id}`}
                    className="w-full rounded border-2 border-cabecera bg-transparent py-2 text-center text-sm font-medium text-cabecera transition-colors hover:bg-cabecera/5"
                >
                    Ver capturas
                </Link>
                <button
                    type="button"
                    onClick={() => onEliminar(punto)}
                    className="w-full cursor-pointer rounded border-2 border-alerta-borde bg-transparent py-2 text-center text-sm font-bold text-alerta-borde transition-colors hover:bg-alerta-fondo"
                >
                    Eliminar punto
                </button>
            </div>
        </article>
    );
}
