import React from 'react';
import { Store } from 'lucide-react';

export default function PanelDetalleNegocio({ punto, onCerrar }) {
    const tieneCoords = punto.coords?.[0] != null && punto.coords?.[1] != null;
    const urlGoogleMaps = tieneCoords
        ? `https://www.google.com/maps/search/?api=1&query=${punto.coords[0]},${punto.coords[1]}`
        : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(punto.direccion || punto.nombre)}`;

    return (
        <article className="relative flex h-full flex-col gap-3 overflow-y-auto scrollbar-thin rounded-md border-2 border-punto-seleccionado bg-[#faebe8] p-5">
            <button
                type="button"
                onClick={onCerrar}
                className="absolute top-2 right-2 z-10 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border-none bg-blanco/70 text-cabecera hover:bg-blanco"
            >
                ✕
            </button>

            <figure className="m-0 flex h-36 w-full shrink-0 items-center justify-center overflow-hidden rounded-sm bg-borde-oscuro/10">
                {punto.imagen ? (
                    <img
                        src={punto.imagen}
                        alt={punto.nombre}
                        className="h-full w-full object-cover"
                    />
                ) : (
                    <Store className="h-10 w-10 text-cabecera/40" />
                )}
            </figure>

            <h2 className="m-0 px-2 text-center text-xl font-bold text-cabecera md:text-2xl">
                {punto.nombre}
            </h2>

            {punto.etiquetas?.length > 0 && (
                <ul className="m-0 flex list-none flex-wrap justify-center gap-2 p-0">
                    {punto.etiquetas.map((etiqueta) => (
                        <li
                            key={etiqueta}
                            className="rounded-md border border-cabecera bg-[#A5D8E8] px-3 py-1 text-[11px] font-medium text-cabecera"
                        >
                            {etiqueta}
                        </li>
                    ))}
                </ul>
            )}

            {punto.oferta && (
                <p className="m-0 rounded-md border border-punto-seleccionado/30 bg-blanco/80 px-3 py-2 text-xs font-bold text-punto-seleccionado">
                    {punto.oferta}
                </p>
            )}

            {punto.descripcion && (
                <p className="m-0 text-sm leading-tight text-borde-oscuro">
                    {punto.descripcion}
                </p>
            )}

            <div className="flex flex-col gap-1">
                <p className="m-0 text-footer text-borde-oscuro/70">Dirección</p>
                <p className="m-0 text-normal leading-tight font-bold text-cabecera">
                    {punto.direccion}
                </p>
                <a
                    href={urlGoogleMaps}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-0.5 text-footer text-principal hover:underline"
                >
                    Ver en mapas
                </a>
            </div>

            {punto.horario && (
                <div className="flex flex-col gap-0.5">
                    <p className="m-0 text-footer text-borde-oscuro/70">Horario</p>
                    <p className="m-0 text-xs font-medium text-borde-oscuro">
                        {punto.horario}
                    </p>
                </div>
            )}

            {punto.telefono && (
                <div className="flex flex-col gap-0.5">
                    <p className="m-0 text-footer text-borde-oscuro/70">Teléfono</p>
                    <p className="m-0 text-normal font-bold text-cabecera">
                        {punto.telefono}
                    </p>
                </div>
            )}

            <div className="mt-auto flex flex-col gap-2 pt-2">
                <a
                    href={urlGoogleMaps}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full rounded-sm bg-cabecera py-2.5 text-center text-sm font-medium text-blanco shadow-sm transition-colors hover:bg-principal"
                >
                    Cómo llegar
                </a>
                {punto.web && (
                    <a
                        href={punto.web}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full rounded-sm border border-cabecera bg-blanco py-2.5 text-center text-sm font-medium text-cabecera transition-colors hover:bg-fondo"
                    >
                        Visitar Web
                    </a>
                )}
            </div>
        </article>
    );
}
