import React, { useEffect, useState } from 'react';
import { Link } from '@inertiajs/react';
import {
    ArrowDown,
    ArrowUp,
    CloudRain,
    Droplets,
    Gauge,
    Loader2,
    TrendingUp,
    Waves,
} from 'lucide-react';
import { ajax } from '@/lib/ajax';
import GraficaMareas from '@/components/mapa/GraficaMareas';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

const cacheCondiciones = new Map();

export default function PanelDetallePunto({
    punto,
    onCerrar,
    onEditar,
    onEliminar,
}) {
    const lat = punto.coords?.[0];
    const lng = punto.coords?.[1];
    const [fechaSeleccionada, setFechaSeleccionada] = useState(null);
    const [graficaAbierta, setGraficaAbierta] = useState(false);
    const claveCache = `${punto.id}:${lat ?? ''}:${lng ?? ''}:${fechaSeleccionada ?? 'hoy'}`;

    const [condiciones, setCondiciones] = useState(
        () => cacheCondiciones.get(claveCache) ?? null,
    );
    const [cargando, setCargando] = useState(
        () => !cacheCondiciones.has(claveCache),
    );
    const [errorCarga, setErrorCarga] = useState(false);

    useEffect(() => {
        let cancelado = false;

        const enCache = cacheCondiciones.get(claveCache);
        if (enCache) {
            setCondiciones(enCache);
            setCargando(false);
            setErrorCarga(false);
            return;
        }

        async function cargarCondiciones() {
            setCargando(true);
            setErrorCarga(false);

            const query = fechaSeleccionada
                ? `?fecha=${encodeURIComponent(fechaSeleccionada)}`
                : '';
            const res = await ajax({
                url: `/puntos/${punto.id}/condiciones${query}`,
            });

            if (cancelado) return;

            if (res.ok && res.data) {
                cacheCondiciones.set(claveCache, res.data);
                setCondiciones(res.data);
            } else {
                setErrorCarga(true);
            }
            setCargando(false);
        }

        void cargarCondiciones();

        return () => {
            cancelado = true;
        };
    }, [punto.id, claveCache, fechaSeleccionada]);

    const actual = condiciones?.actual;
    const mareas = condiciones?.mareas;
    const previsionDias = condiciones?.prevision_dias ?? [];
    const fechaActiva = fechaSeleccionada || condiciones?.fecha_activa;
    const diaActivo =
        previsionDias.find((d) => d.fecha === fechaActiva) ||
        previsionDias[0] ||
        null;
    const esHoy =
        !fechaSeleccionada || fechaSeleccionada === previsionDias[0]?.fecha;

    const textoTemperatura = esHoy
        ? actual?.temperatura != null
            ? `${actual.temperatura} ºC`
            : '—'
        : diaActivo?.temp_max != null
          ? `${diaActivo.temp_min ?? '—'} / ${diaActivo.temp_max} ºC`
          : '—';

    const textoViento = esHoy
        ? actual?.viento_velocidad != null
            ? `${actual.viento_direccion ? `${actual.viento_direccion} ` : ''}${actual.viento_velocidad}`
            : '—'
        : diaActivo?.viento_velocidad != null
          ? `${diaActivo.viento_direccion ? `${diaActivo.viento_direccion} ` : ''}${diaActivo.viento_velocidad}`
          : '—';

    const textoOlas = esHoy
        ? actual?.olas_altura != null
            ? `${actual.olas_altura} m`
            : '—'
        : diaActivo?.olas_max != null
          ? `${diaActivo.olas_max} m`
          : '—';

    const subtextoOlas = esHoy
        ? actual?.olas_periodo != null
            ? `Olas · ${actual.olas_periodo}s${actual.olas_direccion ? ` ${actual.olas_direccion}` : ''}`
            : 'Olas'
        : diaActivo?.olas_periodo != null
          ? `Olas máx · ${diaActivo.olas_periodo}s`
          : 'Olas máx';

    const fuentes = [
        condiciones?.fuentes?.tiempo,
        condiciones?.fuentes?.mareas,
        condiciones?.fuentes?.oleaje,
    ]
        .filter(Boolean)
        .join(' · ');

    return (
        <article className="relative flex h-full scrollbar-thin flex-col gap-5 overflow-y-auto p-1">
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
                    {lat != null && lng != null
                        ? ` - ${Number(lat).toFixed(4)}º N, ${Number(lng).toFixed(4)}º W`
                        : ''}
                </p>
                {(actual?.estado_cielo || actual?.municipio) && (
                    <p className="m-0 mt-1 text-xs font-medium text-principal">
                        {[
                            esHoy
                                ? actual?.estado_cielo
                                : diaActivo?.estado_cielo,
                            actual?.municipio,
                        ]
                            .filter(Boolean)
                            .join(' · ')}
                    </p>
                )}
            </div>

            {cargando && !condiciones ? (
                <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-2 rounded border border-principal/20 bg-principal/5 px-3 py-2.5 text-xs font-medium text-cabecera">
                        <Loader2 className="h-4 w-4 shrink-0 animate-spin text-principal" />
                        <span>Cargando mareas y tiempo...</span>
                    </div>
                    <div className="h-24 animate-pulse rounded bg-borde-oscuro/10" />
                    <div className="h-20 animate-pulse rounded bg-borde-oscuro/10" />
                    <div className="h-16 animate-pulse rounded bg-borde-oscuro/10" />
                </div>
            ) : errorCarga && !condiciones ? (
                <p className="m-0 rounded border border-alerta-borde/30 bg-alerta-fondo p-3 text-xs text-alerta-borde">
                    No se pudieron cargar los datos de mareas y tiempo en este
                    momento.
                </p>
            ) : (
                <>
                    {/* Mareas */}
                    <div className="m-0 flex flex-col gap-2.5 p-0">
                        <div className="flex items-center justify-between gap-2">
                            <h3 className="m-0 flex items-center gap-1.5 text-base font-bold text-cabecera">
                                Mareas
                                {cargando && (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin text-principal" />
                                )}
                            </h3>
                            <div className="flex items-center gap-2">
                                {mareas?.puerto && (
                                    <span className="text-[11px] font-medium text-borde-oscuro/70">
                                        Ref. {mareas.puerto}
                                    </span>
                                )}
                                {mareas?.eventos?.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() => setGraficaAbierta(true)}
                                        className="inline-flex cursor-pointer items-center gap-1 rounded border border-principal/30 bg-principal/10 px-2 py-0.5 text-[11px] font-semibold text-principal transition-colors hover:bg-principal hover:text-blanco"
                                    >
                                        <TrendingUp className="h-3 w-3" />
                                        Ver gráfica
                                    </button>
                                )}
                            </div>
                        </div>

                        {mareas?.eventos?.length > 0 ? (
                            <>
                                <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
                                    {mareas.eventos.map((evento, idx) => (
                                        <li
                                            key={`${evento.hora}-${idx}`}
                                            className={`flex items-center justify-between rounded px-2 py-1 text-[13px] ${
                                                evento.es_proxima
                                                    ? 'border border-principal/30 bg-principal/10 font-semibold text-cabecera'
                                                    : 'border-b border-borde-oscuro/10 text-borde-oscuro'
                                            }`}
                                        >
                                            <span className="flex items-center gap-1.5">
                                                {evento.tipo === 'Pleamar' ? (
                                                    <ArrowUp className="h-3.5 w-3.5 text-principal" />
                                                ) : (
                                                    <ArrowDown className="h-3.5 w-3.5 text-punto-seleccionado" />
                                                )}
                                                <span>{evento.tipo}</span>
                                                {evento.es_proxima && (
                                                    <span className="rounded bg-principal px-1.5 py-0.5 text-[9px] font-bold text-blanco uppercase">
                                                        Próxima
                                                    </span>
                                                )}
                                            </span>
                                            <span className="font-medium">
                                                {evento.hora} - {evento.altura}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                                <p className="m-0 text-right text-[10px] text-borde-oscuro/55">
                                    © Instituto Hidrográfico de la Marina
                                </p>
                            </>
                        ) : (
                            <p className="m-0 text-xs text-borde-oscuro/70">
                                {cargando
                                    ? 'Actualizando mareas...'
                                    : 'No hay datos de marea disponibles para esta fecha.'}
                            </p>
                        )}
                    </div>

                    {/* Tiempo y estado del mar */}
                    <div className="m-0 flex flex-col gap-3 p-0">
                        <h3 className="m-0 text-base font-bold text-cabecera">
                            {esHoy
                                ? 'Tiempo actual'
                                : `Previsión (${diaActivo?.etiqueta})`}
                        </h3>

                        <div className="flex w-full gap-2">
                            <p className="m-0 flex flex-1 flex-col items-center justify-center rounded bg-[#f5e6e1] p-2">
                                <span className="text-lg leading-none font-bold text-cabecera">
                                    {textoTemperatura}
                                </span>
                                <span className="mt-1 text-center text-[10px] text-borde-oscuro uppercase">
                                    {esHoy ? 'Temperatura' : 'Mín / Máx'}
                                </span>
                            </p>
                            <p className="m-0 flex flex-1 flex-col items-center justify-center rounded bg-[#f5e6e1] p-2">
                                <span className="text-lg leading-none font-bold text-cabecera">
                                    {textoViento}
                                </span>
                                <span className="mt-1 text-center text-[10px] text-borde-oscuro uppercase">
                                    Viento km/h
                                </span>
                            </p>
                            <p className="m-0 flex flex-1 flex-col items-center justify-center rounded bg-[#f5e6e1] p-2">
                                <span className="text-lg leading-none font-bold text-cabecera">
                                    {textoOlas}
                                </span>
                                <span className="mt-1 text-center text-[10px] text-borde-oscuro uppercase">
                                    {subtextoOlas}
                                </span>
                            </p>
                        </div>

                        {/* Indicadores extra útiles para la pesca */}
                        <div className="grid grid-cols-2 gap-2 text-xs">
                            <div className="flex items-center justify-between rounded border border-borde-oscuro/10 bg-blanco px-2.5 py-1.5">
                                <span className="flex items-center gap-1.5 text-borde-oscuro/75">
                                    <Waves className="h-3.5 w-3.5 text-principal" />
                                    Agua
                                </span>
                                <span className="font-bold text-cabecera">
                                    {actual?.agua_temperatura != null
                                        ? `${actual.agua_temperatura} ºC`
                                        : '—'}
                                </span>
                            </div>
                            <div className="flex items-center justify-between rounded border border-borde-oscuro/10 bg-blanco px-2.5 py-1.5">
                                <span className="flex items-center gap-1.5 text-borde-oscuro/75">
                                    <Gauge className="h-3.5 w-3.5 text-principal" />
                                    Presión
                                </span>
                                <span className="font-bold text-cabecera">
                                    {actual?.presion != null
                                        ? `${actual.presion} hPa`
                                        : '—'}
                                </span>
                            </div>
                            <div className="flex items-center justify-between rounded border border-borde-oscuro/10 bg-blanco px-2.5 py-1.5">
                                <span className="flex items-center gap-1.5 text-borde-oscuro/75">
                                    <Droplets className="h-3.5 w-3.5 text-principal" />
                                    Humedad
                                </span>
                                <span className="font-bold text-cabecera">
                                    {actual?.humedad != null
                                        ? `${actual.humedad} %`
                                        : '—'}
                                </span>
                            </div>
                            <div className="flex items-center justify-between rounded border border-borde-oscuro/10 bg-blanco px-2.5 py-1.5">
                                <span className="flex items-center gap-1.5 text-borde-oscuro/75">
                                    <CloudRain className="h-3.5 w-3.5 text-principal" />
                                    Lluvia
                                </span>
                                <span className="font-bold text-cabecera">
                                    {(esHoy
                                        ? actual?.lluvia_prob
                                        : diaActivo?.lluvia_prob) != null
                                        ? `${esHoy ? actual.lluvia_prob : diaActivo.lluvia_prob} %`
                                        : '—'}
                                </span>
                            </div>
                        </div>

                        {esHoy && actual?.racha_max != null && (
                            <p className="m-0 text-[11px] text-borde-oscuro/80">
                                Rachas máximas estimadas:{' '}
                                <strong className="text-cabecera">
                                    {actual.racha_max} km/h
                                </strong>
                            </p>
                        )}
                    </div>

                    {/* Selector de previsión (48 h gratis / 7 días Premium) */}
                    {previsionDias.length > 0 && (
                        <div className="flex flex-col gap-2">
                            <div className="flex items-center justify-between gap-2">
                                <h3 className="m-0 text-sm font-bold text-cabecera">
                                    Previsión (
                                    {condiciones?.es_premium
                                        ? '7 días'
                                        : '48 h'}
                                    )
                                </h3>
                                {!condiciones?.es_premium && (
                                    <Link
                                        href="/suscripcion"
                                        className="text-[11px] font-medium text-principal hover:underline"
                                    >
                                        7 días en Premium
                                    </Link>
                                )}
                            </div>

                            <div className="flex scrollbar-thin gap-1.5 overflow-x-auto pb-1">
                                {previsionDias.map((dia) => {
                                    const activo = dia.fecha === fechaActiva;
                                    return (
                                        <button
                                            key={dia.fecha}
                                            type="button"
                                            onClick={() =>
                                                setFechaSeleccionada(dia.fecha)
                                            }
                                            className={`flex min-w-17 shrink-0 cursor-pointer flex-col items-center gap-0.5 rounded border px-2 py-1.5 text-center transition-colors ${
                                                activo
                                                    ? 'border-principal bg-principal text-blanco shadow-sm'
                                                    : 'border-borde-oscuro/15 bg-blanco text-cabecera hover:bg-principal/10'
                                            }`}
                                        >
                                            <span className="text-[11px] font-bold">
                                                {dia.etiqueta}
                                            </span>
                                            <span className="text-[11px]">
                                                {dia.temp_max != null
                                                    ? `${dia.temp_max}º`
                                                    : '—'}
                                                <span
                                                    className={
                                                        activo
                                                            ? 'text-blanco/80'
                                                            : 'text-borde-oscuro/60'
                                                    }
                                                >
                                                    {dia.temp_min != null
                                                        ? `/${dia.temp_min}º`
                                                        : ''}
                                                </span>
                                            </span>
                                            {dia.olas_max != null && (
                                                <span
                                                    className={`text-[10px] ${
                                                        activo
                                                            ? 'text-blanco/90'
                                                            : 'text-principal'
                                                    }`}
                                                >
                                                    {dia.olas_max}m
                                                </span>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {fuentes && (
                        <p className="m-0 text-[10px] text-borde-oscuro/60">
                            Datos: {fuentes}
                        </p>
                    )}
                </>
            )}

            <div className="m-0 mt-auto flex flex-col gap-2.5 p-0 pt-2">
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

            <Dialog
                open={graficaAbierta}
                onOpenChange={(open) => !open && setGraficaAbierta(false)}
            >
                <DialogContent className="w-[94vw] max-w-xl border border-borde-oscuro/20 bg-fondo p-4 sm:max-w-xl sm:p-6">
                    <DialogHeader className="gap-1 pr-8">
                        <DialogTitle className="text-lg font-bold text-cabecera">
                            Mareas — {punto.nombre}
                        </DialogTitle>
                        <DialogDescription className="text-xs text-borde-oscuro/70">
                            {mareas?.puerto
                                ? `Puerto de referencia: ${mareas.puerto}`
                                : 'Predicción de mareas'}
                            {diaActivo?.etiqueta
                                ? ` · ${diaActivo.etiqueta}`
                                : ''}
                        </DialogDescription>
                    </DialogHeader>

                    {mareas?.eventos?.length > 1 && (
                        <GraficaMareas
                            eventos={mareas.eventos}
                            esHoy={esHoy}
                            claseAltura="h-56"
                        />
                    )}

                    <p className="m-0 text-right text-[10px] text-borde-oscuro/60">
                        © Instituto Hidrográfico de la Marina
                    </p>
                </DialogContent>
            </Dialog>
        </article>
    );
}
