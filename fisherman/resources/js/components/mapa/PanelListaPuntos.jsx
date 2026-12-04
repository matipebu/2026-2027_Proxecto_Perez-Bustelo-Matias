import React, { useEffect, useState } from 'react';
import { Link } from '@inertiajs/react';
import { Store } from 'lucide-react';

const INTERVALO_BANNER_MS = 30000;

const ETIQUETAS_ESTADO = {
    activo: 'bg-emerald-100 text-emerald-800',
    pendiente: 'bg-amber-100 text-amber-800',
    finalizado: 'bg-borde-oscuro/10 text-borde-oscuro/70',
};

export default function PanelListaPuntos({
    puntos = [],
    anuncios = [],
    misNegocios = [],
    esPescador = false,
    esNegocio = false,
    esPremium = false,
    limitePuntosGratuito = 10,
    onSeleccionarNegocio,
    onSeleccionarPunto,
}) {
    const [indiceBanner, setIndiceBanner] = useState(0);

    useEffect(() => {
        if (esNegocio || anuncios.length <= 1) return;

        const intervalo = setInterval(() => {
            setIndiceBanner((prev) => (prev + 1) % anuncios.length);
        }, INTERVALO_BANNER_MS);

        return () => clearInterval(intervalo);
    }, [esNegocio, anuncios.length]);

    const puntosPesca = puntos.filter((m) => m.tipo === 'punto');
    const limiteAlcanzado =
        esPescador && !esPremium && puntosPesca.length >= limitePuntosGratuito;
    const indiceSeguro =
        anuncios.length > 0 ? indiceBanner % anuncios.length : 0;
    const negocioActual = anuncios[indiceSeguro] || null;

    return (
        <>
            {!esNegocio && negocioActual && (
                <div
                    onClick={() => onSeleccionarNegocio(negocioActual)}
                    className="flex shrink-0 cursor-pointer flex-col rounded-md border-2 border-punto-seleccionado bg-blanco p-2.5 shadow-sm transition-colors hover:bg-fondo/50"
                >
                    <div
                        key={negocioActual.id}
                        className="flex animate-in flex-col gap-2 duration-300 fade-in"
                    >
                        <div className="flex items-center justify-between gap-2">
                            <h2 className="m-0 text-base leading-tight font-bold text-cabecera">
                                {negocioActual.nombre}
                            </h2>
                            <span className="shrink-0 rounded bg-punto-seleccionado/10 px-1.5 py-0.5 text-xs font-bold text-punto-seleccionado uppercase">
                                {negocioActual.tipo_paquete === 'destacado'
                                    ? 'Destacado'
                                    : 'Tienda'}
                            </span>
                        </div>

                        <div className="hidden items-start gap-2.5 md:flex">
                            <figure
                                aria-hidden={!negocioActual.imagen || undefined}
                                className="m-0 flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded border border-borde-oscuro/20 bg-fondo"
                            >
                                {negocioActual.imagen ? (
                                    <img
                                        src={negocioActual.imagen}
                                        alt={`Imagen de ${negocioActual.nombre}`}
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <Store
                                        className="h-5 w-5 text-borde-oscuro/50"
                                        aria-hidden="true"
                                    />
                                )}
                            </figure>
                            <span className="flex w-full flex-col gap-1">
                                <p className="m-0 line-clamp-2 text-[11px] leading-tight text-borde-oscuro">
                                    {negocioActual.oferta ||
                                        negocioActual.descripcion ||
                                        negocioActual.direccion}
                                </p>
                                <button
                                    type="button"
                                    className="mt-1 w-full cursor-pointer rounded border border-punto-seleccionado bg-transparent px-2 py-0.5 text-[11px] font-medium text-punto-seleccionado transition-colors hover:bg-punto-seleccionado hover:text-blanco"
                                >
                                    Más info
                                </button>
                            </span>
                        </div>
                    </div>
                </div>
            )}

            {esNegocio ? (
                <div className="m-0 mt-1 flex min-h-0 flex-1 flex-col gap-1 px-1">
                    <h3 className="m-0 text-lg font-bold text-cabecera">
                        Mis negocios
                    </h3>
                    <p className="m-0 text-[11px] leading-snug text-borde-oscuro">
                        Toca uno de tus negocios para ver su ficha y ubicarlo en
                        el mapa.
                    </p>

                    {misNegocios.length > 0 ? (
                        <ul className="m-0 mt-1 flex flex-1 scrollbar-thin list-none flex-col gap-1.5 overflow-y-auto p-0 pr-1">
                            {misNegocios.map((negocio, index) => (
                                <li
                                    key={negocio.id}
                                    onClick={() =>
                                        onSeleccionarNegocio(negocio)
                                    }
                                    className="flex shrink-0 cursor-pointer items-center justify-between gap-2 rounded border border-punto-seleccionado/50 bg-blanco p-2 shadow-sm transition-colors hover:bg-punto-seleccionado/10"
                                >
                                    <div className="flex min-w-0 items-center gap-2.5">
                                        <p className="m-0 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-punto-seleccionado text-[11px] font-bold text-blanco">
                                            {index + 1}
                                        </p>
                                        <p className="m-0 flex min-w-0 flex-col">
                                            <span className="truncate text-[13px] leading-tight font-bold text-cabecera">
                                                {negocio.nombre}
                                            </span>
                                            <span className="truncate text-xs text-borde-oscuro/75">
                                                {negocio.direccion}
                                            </span>
                                        </p>
                                    </div>
                                    {negocio.estado && (
                                        <span
                                            className={`shrink-0 rounded px-1.5 py-0.5 text-xs font-bold uppercase ${
                                                ETIQUETAS_ESTADO[
                                                    negocio.estado
                                                ] ||
                                                'bg-fondo text-borde-oscuro'
                                            }`}
                                        >
                                            {negocio.estado}
                                        </span>
                                    )}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="mt-2 flex flex-col items-center gap-2 rounded border border-dashed border-borde-oscuro/25 bg-blanco/60 p-4 text-center">
                            <p className="m-0 text-xs text-borde-oscuro/70">
                                Aún no tienes negocios publicados.
                            </p>
                            <Link
                                href="/negocios"
                                className="rounded bg-cabecera px-3 py-1.5 text-xs font-medium text-blanco transition-colors hover:bg-principal"
                            >
                                Gestionar mis negocios
                            </Link>
                        </div>
                    )}
                </div>
            ) : (
                <div className="m-0 mt-1 flex min-h-0 flex-1 flex-col gap-0.5 px-1">
                    <h3 className="m-0 text-lg font-bold text-cabecera">
                        Selecciona un punto
                    </h3>
                    <p className="m-0 text-[11px] leading-snug text-borde-oscuro">
                        Toca un punto en el mapa para ver las mareas, el tiempo
                        y más información.
                    </p>

                    <div className="flex items-center justify-between gap-2">
                        <h4 className="m-0 shrink-0 text-sm font-bold text-cabecera">
                            Mis puntos
                        </h4>
                        {esPescador && !esPremium && (
                            <span
                                className={`text-[11px] font-bold ${
                                    limiteAlcanzado
                                        ? 'text-alerta-borde'
                                        : 'text-borde-oscuro/70'
                                }`}
                            >
                                {puntosPesca.length}/{limitePuntosGratuito}
                            </span>
                        )}
                    </div>

                    {limiteAlcanzado && (
                        <Link
                            href="/suscripcion"
                            className="my-1 rounded border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-[11px] font-medium text-amber-900 transition-colors hover:bg-amber-100"
                        >
                            Has alcanzado el límite de {limitePuntosGratuito}{' '}
                            puntos gratuitos. Hazte Premium para añadir más.
                        </Link>
                    )}

                    {puntosPesca.length > 0 ? (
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
                                        <span className="text-xs text-borde-oscuro/80">
                                            {punto.zona}
                                        </span>
                                    </p>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="m-0 mt-2 rounded border border-dashed border-borde-oscuro/25 bg-blanco/60 p-3 text-center text-xs text-borde-oscuro/70">
                            {esPescador
                                ? 'Aún no tienes puntos de pesca guardados.'
                                : 'No tienes puntos de pesca. Solo los pescadores pueden añadir puntos.'}
                        </p>
                    )}
                </div>
            )}
        </>
    );
}
