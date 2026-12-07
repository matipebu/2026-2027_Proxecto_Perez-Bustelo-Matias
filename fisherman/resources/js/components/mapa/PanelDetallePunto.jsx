import { useEffect, useState } from 'react';
import { Link } from '@inertiajs/react';
import { ArrowDown, ArrowUp, CloudRain, Droplets, Gauge, Loader2, Waves, } from 'lucide-react';
import { ajax } from '@/lib/ajax';

export default function PanelDetallePunto({punto,onCerrar,onEditar,onEliminar,})
{   //Obtenemos latitud y longitud del punto
    const lat = punto.coords?.[0];
    const lng = punto.coords?.[1];

    //Declaramos estados
    const [fechaSeleccionada, setFechaSeleccionada] = useState(null);
    const [condiciones, setCondiciones] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [errorCarga, setErrorCarga] = useState(false);

    //Carga mediante ajax la peticion de información de tiempo, mareas, si se cambia algun dato como el id del punto lat, lang o fecha seleccionada se vuelve a ejecutar
    useEffect(() => {
        let cancelado = false;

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
                setCondiciones(res.data);
            } else {
                setErrorCarga(true);
            }
            setCargando(false);
        }

        cargarCondiciones();

        return () => {
            cancelado = true;
        };
    }, [punto.id, lat, lng, fechaSeleccionada]);

    //Condiciones del dia actual seleccionado
    const actual = condiciones?.actual;
    const mareas = condiciones?.mareas;
    const previsionDias = condiciones?.prevision_dias ?? [];
    const fechaActiva = fechaSeleccionada || condiciones?.fecha_activa;
    const diaActivo =
        previsionDias.find((d) => d.fecha === fechaActiva) || previsionDias[0] || null;
    const esHoy =
        !fechaSeleccionada || fechaSeleccionada === previsionDias[0]?.fecha;
    const datos = esHoy ? actual : diaActivo;

    //Fuentes a poner obligatorias
    const fuentes = [
        condiciones?.fuentes?.tiempo,
        condiciones?.fuentes?.mareas,
        condiciones?.fuentes?.oleaje,
    ].filter(Boolean).join(' · ');

    return (
        <section className="relative flex h-full scrollbar-thin flex-col gap-5 overflow-y-auto p-1">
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
                        ].filter(Boolean).join(' · ')}
                    </p>
                )}
            </div>

            {cargando && !condiciones ? (
                <span className="flex flex-col gap-3 items-center  rounded border border-principal/20 bg-principal/5 px-3 py-2.5 text-xs font-medium text-cabecera">
                        <Loader2 className="h-4 w-4 shrink-0 animate-spin text-principal" />
                        <p>Cargando mareas y tiempo...</p>
                </span>
            ) : errorCarga && !condiciones ? (
                <p className="m-0 rounded border border-alerta-borde/30 bg-alerta-fondo p-3 text-xs text-alerta-borde">
                    No se pudieron cargar los datos de mareas y tiempo en este
                    momento.
                </p>
            ) : (
                <>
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
            
                            <ul className="m-0 flex list-none scrollbar-thin gap-1.5 overflow-x-auto p-0 pb-1">
                                {previsionDias.map((dia) => {
                                    const activo = dia.fecha === fechaActiva;
                                    return (
                                        <li
                                            key={dia.fecha}
                                            className="shrink-0"
                                        >
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setFechaSeleccionada(
                                                        dia.fecha,
                                                    )
                                                }
                                                className={`flex min-w-17 cursor-pointer flex-col items-center gap-0.5 rounded border px-2 py-1.5 text-center transition-colors ${
                                                    activo
                                                        ? 'border-principal bg-principal text-blanco shadow-sm'
                                                        : 'border-borde-oscuro/15 bg-blanco text-cabecera hover:bg-principal/10'
                                                }`}
                                            >
                                                <p className="text-[11px] font-bold">
                                                    {dia.etiqueta}
                                                </p>
                                                <p className="text-[11px]">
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
                                                </p>
                                                {dia.olas_max != null && (
                                                    <p
                                                        className={`text-[10px] ${
                                                            activo
                                                                ? 'text-blanco/90'
                                                                : 'text-principal'
                                                        }`}
                                                    >
                                                        {dia.olas_max}m
                                                    </p>
                                                )}
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    )}

                    {/* Mareas */}
                    <div className="m-0 flex flex-col gap-2.5 p-0">
                        <h3 className="m-0 flex items-center gap-1.5 text-base font-bold text-cabecera">
                            Mareas
                            {cargando && (
                                <Loader2 className="h-3.5 w-3.5 animate-spin text-principal" />
                            )}
                        </h3>

                        {mareas?.eventos?.length > 0 ? (
                            <>
                                <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
                                    {mareas.eventos.map((evento, idx) => (
                                        <li
                                            key={`${evento.hora}-${idx}`}
                                            className="flex items-center justify-between border-b border-borde-oscuro/10 px-2 py-1 text-[13px] text-borde-oscuro"
                                        >
                                            <span className="flex items-center gap-1.5">
                                                {evento.tipo === 'Pleamar' ? (
                                                    <ArrowUp className="h-3.5 w-3.5 text-principal" />
                                                ) : (
                                                    <ArrowDown className="h-3.5 w-3.5 text-punto-seleccionado" />
                                                )}
                                                <span>{evento.tipo}</span>
                                            </span>
                                            <span className="font-medium">
                                                {evento.hora} - {evento.altura}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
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

                        <ul className="m-0 flex w-full list-none gap-2 p-0">
                            <li className="flex flex-1 flex-col items-center justify-center rounded bg-[#f5e6e1] p-2">
                                <span className="text-lg leading-none font-bold text-cabecera">
                                    {esHoy
                                        ? actual?.temperatura != null
                                            ? `${actual.temperatura} ºC`
                                            : '—'
                                        : diaActivo?.temp_max != null
                                          ? `${diaActivo.temp_min ?? '—'} / ${diaActivo.temp_max} ºC`
                                          : '—'}
                                </span>
                                <span className="mt-1 text-center text-[10px] text-borde-oscuro uppercase">
                                    {esHoy ? 'Temperatura' : 'Mín / Máx'}
                                </span>
                            </li>
                            <li className="flex flex-1 flex-col items-center justify-center rounded bg-[#f5e6e1] p-2">
                                <span className="text-lg leading-none font-bold text-cabecera">
                                    {datos?.viento_velocidad != null
                                        ? `${datos.viento_direccion ?? ''} ${datos.viento_velocidad}`.trim()
                                        : '—'}
                                </span>
                                <span className="mt-1 text-center text-[10px] text-borde-oscuro uppercase">
                                    Viento km/h
                                </span>
                            </li>
                            <li className="flex flex-1 flex-col items-center justify-center rounded bg-[#f5e6e1] p-2">
                                <span className="text-lg leading-none font-bold text-cabecera">
                                    {(datos?.olas_altura ?? datos?.olas_max) !=
                                    null
                                        ? `${datos.olas_altura ?? datos.olas_max} m`
                                        : '—'}
                                </span>
                                <span className="mt-1 text-center text-[10px] text-borde-oscuro uppercase">
                                    {`Olas${esHoy ? '' : ' máx'}${datos?.olas_periodo != null ? ` · ${datos.olas_periodo}s` : ''}${esHoy && actual?.olas_direccion ? ` ${actual.olas_direccion}` : ''}`}
                                </span>
                            </li>
                        </ul>

                        {/* Indicadores extra útiles para la pesca */}
                        <ul className="m-0 flex list-none flex-wrap gap-2 p-0 text-xs">
                            <li className="flex flex-1 basis-[calc(50%-0.25rem)] items-center justify-between rounded border border-borde-oscuro/10 bg-blanco px-2.5 py-1.5">
                                <span className="flex items-center gap-1.5 text-borde-oscuro/75">
                                    <Waves className="h-3.5 w-3.5 text-principal" />
                                    Agua
                                </span>
                                <p className="font-bold text-cabecera">
                                    {actual?.agua_temperatura != null
                                        ? `${actual.agua_temperatura} ºC`
                                        : '—'}
                                </p>
                            </li>
                            <li className="flex flex-1 basis-[calc(50%-0.25rem)] items-center justify-between rounded border border-borde-oscuro/10 bg-blanco px-2.5 py-1.5">
                                <span className="flex items-center gap-1.5 text-borde-oscuro/75">
                                    <Gauge className="h-3.5 w-3.5 text-principal" />
                                    Presión
                                </span>
                                <p className="font-bold text-cabecera">
                                    {actual?.presion != null
                                        ? `${actual.presion} hPa`
                                        : '—'}
                                </p>
                            </li>
                            <li className="flex flex-1 basis-[calc(50%-0.25rem)] items-center justify-between rounded border border-borde-oscuro/10 bg-blanco px-2.5 py-1.5">
                                <span className="flex items-center gap-1.5 text-borde-oscuro/75">
                                    <Droplets className="h-3.5 w-3.5 text-principal" />
                                    Humedad
                                </span>
                                <p className="font-bold text-cabecera">
                                    {actual?.humedad != null
                                        ? `${actual.humedad} %`
                                        : '—'}
                                </p>
                            </li>
                            <li className="flex flex-1 basis-[calc(50%-0.25rem)] items-center justify-between rounded border border-borde-oscuro/10 bg-blanco px-2.5 py-1.5">
                                <span className="flex items-center gap-1.5 text-borde-oscuro/75">
                                    <CloudRain className="h-3.5 w-3.5 text-principal" />
                                    Lluvia
                                </span>
                                <p className="font-bold text-cabecera">
                                    {datos?.lluvia_prob != null
                                        ? `${datos.lluvia_prob} %`
                                        : '—'}
                                </p>
                            </li>
                        </ul>

                        {esHoy && actual?.racha_max != null && (
                            <p className="m-0 text-[11px] text-borde-oscuro/80">
                                Rachas máximas estimadas:{' '}
                                <strong className="text-cabecera">
                                    {actual.racha_max} km/h
                                </strong>
                            </p>
                        )}
                    </div>


                    {fuentes && (
                        <p className="m-0 text-[10px] text-borde-oscuro/60 self-end">
                            Fuentes: {fuentes}
                        </p>
                    )}
                </>
            )}

            <ul className="m-0 mt-auto flex list-none flex-col gap-2.5 p-0 pt-2">
                <li className="w-full">
                    <button
                        type="button"
                        onClick={() => onEditar(punto)}
                        className="w-full cursor-pointer rounded border-none bg-principal py-2.5 text-center text-sm font-medium text-blanco shadow-sm transition-colors hover:bg-cabecera"
                    >
                        Editar punto
                    </button>
                </li>
                <li className="w-full">
                    <Link
                        href={`/capturas/crear?punto=${punto.id}`}
                        className="block w-full rounded bg-cabecera py-2.5 text-center text-sm font-medium text-blanco shadow-sm transition-colors hover:bg-principal"
                    >
                        Añadir Captura
                    </Link>
                </li>
                <li className="w-full">
                    <Link
                        href={`/capturas?punto=${punto.id}`}
                        className="block w-full rounded border-2 border-cabecera bg-transparent py-2 text-center text-sm font-medium text-cabecera transition-colors hover:bg-cabecera/5"
                    >
                        Ver capturas
                    </Link>
                </li>
                <li className="w-full">
                    <button
                        type="button"
                        onClick={() => onEliminar(punto)}
                        className="w-full cursor-pointer rounded border-2 border-alerta-borde bg-transparent py-2 text-center text-sm font-bold text-alerta-borde transition-colors hover:bg-alerta-fondo"
                    >
                        Eliminar punto
                    </button>
                </li>
            </ul>
<span>
    <p></p>
    <p></p>
</span>

<p>
    <span></span>
    <span></span>
</p>
        </section>
    );
}
