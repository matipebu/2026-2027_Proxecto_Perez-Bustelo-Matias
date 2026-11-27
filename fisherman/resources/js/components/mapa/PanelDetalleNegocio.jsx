import React from 'react';

export default function PanelDetalleNegocio({ punto, onCerrar }) {
    return (
        <article className="relative flex h-full flex-col justify-between overflow-hidden rounded-md border-2 border-punto-seleccionado bg-[#faebe8] p-5">
            <button
                type="button"
                onClick={onCerrar}
                className="absolute top-2 right-2 z-10 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border-none bg-blanco/70 text-cabecera hover:bg-blanco"
            >✕</button>

            <figure className="m-0 h-36 w-full bg-borde-oscuro/10">
                <img
                    src={punto.imagen}
                    alt={punto.nombre}
                    className="h-full w-full rounded-sm object-cover"
                />
            </figure>
            <h2 className="m-0 mt-3 px-2 text-center text-xl font-bold text-cabecera md:text-2xl">
                {punto.nombre}
            </h2>

            <ul className="m-0 flex list-none flex-wrap justify-center gap-2 p-0">
                {punto.etiquetas?.map((etiqueta) => (
                    <li
                        key={etiqueta}
                        className="rounded-md border border-cabecera bg-[#A5D8E8] px-3 py-1 text-[11px] font-medium text-cabecera"
                    >
                        {etiqueta}
                    </li>
                ))}
            </ul>

            <p className="m-0 text-sm leading-tight text-borde-oscuro">
                {punto.descripcion}
            </p>

            <div className="flex flex-col gap-1">
                <p className="text-footer text-borde-oscuro/70">Dirección</p>
                <p className="text-normal leading-tight font-bold text-cabecera">
                    {punto.direccion}
                </p>
                <a
                    href="#"
                    className="mt-0.5 text-footer text-principal hover:underline"
                >
                    Ver en mapas
                </a>
            </div>

            <div className="flex flex-col gap-0.5">
                <p className="text-footer text-borde-oscuro/70">Teléfono</p>
                <p className="text-normal font-bold text-cabecera">
                    {punto.telefono}
                </p>
            </div>

            <div className="mt-2 flex flex-col gap-2">
                <button
                    type="button"
                    className="w-full cursor-pointer rounded-sm border-none bg-cabecera py-2.5 text-sm font-medium text-blanco shadow-sm transition-colors hover:bg-principal"
                >
                    Cómo llegar
                </button>
                <button
                    type="button"
                    className="w-full cursor-pointer rounded-sm border border-cabecera bg-blanco py-2.5 text-sm font-medium text-cabecera transition-colors hover:bg-fondo"
                >
                    Visitar Web
                </button>
            </div>
        </article>
    );
}
