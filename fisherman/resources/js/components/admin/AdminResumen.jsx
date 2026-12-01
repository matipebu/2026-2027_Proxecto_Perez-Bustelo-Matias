import React from 'react';
import { Users, Store, CreditCard, MapPin, Fish, Compass, CheckCircle2, Clock } from 'lucide-react';

/**
 * Tarjeta KPI individual del resumen de administración.
 */
function TarjetaMetrica({ icono: Icono, titulo, valor, detalle, destacado = false, onClick }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`text-left bg-blanco rounded-xl p-4 border shadow-sm transition-all flex items-start gap-3.5 cursor-pointer hover:shadow-md ${
                destacado
                    ? 'border-amber-400 bg-amber-50/40'
                    : 'border-borde-oscuro/10 hover:border-principal/40'
            }`}
        >
            <span
                className={`w-11 h-11 rounded-lg shrink-0 flex items-center justify-center ${
                    destacado
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-cabecera/10 text-cabecera'
                }`}
            >
                <Icono className="w-5 h-5" />
            </span>

            <span className="flex flex-col min-w-0">
                <span className="text-xs font-bold uppercase tracking-wider text-borde-oscuro/60">
                    {titulo}
                </span>
                <span className="text-2xl font-bold text-cabecera leading-tight mt-0.5">
                    {valor}
                </span>
                {detalle && (
                    <span className="text-xs text-borde-oscuro/70 mt-1">
                        {detalle}
                    </span>
                )}
            </span>
        </button>
    );
}

/**
 * Vista de resumen general del panel de administración.
 */
export default function AdminResumen({ estadisticas, anuncios = [], onCambiarTab, onAprobarAnuncio }) {
    const pendientes = anuncios.filter((a) => a.estado === 'pendiente');

    return (
        <div className="flex flex-col gap-6">
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <TarjetaMetrica
                    icono={Users}
                    titulo="Usuarios registrados"
                    valor={estadisticas.totalUsuarios}
                    detalle={`${estadisticas.usuariosPescadores} pescadores · ${estadisticas.usuariosNegocios} negocios · ${estadisticas.usuariosAdmins} admin`}
                    onClick={() => onCambiarTab('usuarios')}
                />

                <TarjetaMetrica
                    icono={Store}
                    titulo="Anuncios de negocios"
                    valor={estadisticas.totalAnuncios}
                    detalle={
                        estadisticas.anunciosPendientes > 0
                            ? `${estadisticas.anunciosPendientes} pendiente(s) de revisión · ${estadisticas.anunciosActivos} activos`
                            : `${estadisticas.anunciosActivos} activos actualmente`
                    }
                    destacado={estadisticas.anunciosPendientes > 0}
                    onClick={() => onCambiarTab('anuncios')}
                />

                <TarjetaMetrica
                    icono={CreditCard}
                    titulo="Suscripciones"
                    valor={estadisticas.suscripcionesActivas}
                    detalle={`Activas de ${estadisticas.totalSuscripciones} registradas`}
                    onClick={() => onCambiarTab('suscripciones')}
                />

                <TarjetaMetrica
                    icono={MapPin}
                    titulo="Puntos de pesca"
                    valor={estadisticas.totalPuntos}
                    detalle={
                        estadisticas.puntosSinZona > 0
                            ? `${estadisticas.puntosSinZona} sin zona asignada`
                            : 'Todos asignados a una zona'
                    }
                    onClick={() => onCambiarTab('zonas')}
                />

                <TarjetaMetrica
                    icono={Fish}
                    titulo="Capturas registradas"
                    valor={estadisticas.totalCapturas}
                    detalle="Total histórico en la plataforma"
                />

                <TarjetaMetrica
                    icono={Compass}
                    titulo="Zonas PostGIS"
                    valor={estadisticas.totalZonas}
                    detalle="Áreas geográficas disponibles"
                    onClick={() => onCambiarTab('zonas')}
                />
            </section>

            {/* Cola rápida de anuncios pendientes */}
            <section className="bg-blanco rounded-xl border border-borde-oscuro/10 shadow-sm p-5 flex flex-col gap-4">
                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                        <Clock className="w-5 h-5 text-amber-600" />
                        <h3 className="text-lg font-bold text-cabecera m-0">
                            Anuncios pendientes de aprobación
                        </h3>
                    </div>

                    {anuncios.length > 0 && (
                        <button
                            type="button"
                            onClick={() => onCambiarTab('anuncios')}
                            className="text-xs font-bold text-principal hover:underline cursor-pointer bg-transparent border-none"
                        >
                            Ver todos ({anuncios.length})
                        </button>
                    )}
                </div>

                {pendientes.length > 0 ? (
                    <ul className="flex flex-col gap-3 m-0 p-0 list-none">
                        {pendientes.map((anuncio) => (
                            <li
                                key={anuncio.id}
                                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-lg bg-fondo/50 border border-borde-oscuro/10"
                            >
                                <div className="flex flex-col gap-0.5">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <span className="font-bold text-cabecera text-sm">
                                            {anuncio.nombre_negocio}
                                        </span>
                                        <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded-full bg-principal/10 text-principal">
                                            {anuncio.tipo_paquete}
                                        </span>
                                    </div>
                                    <span className="text-xs text-borde-oscuro/75">
                                        {anuncio.direccion} · Propietario: {anuncio.user?.name ?? '—'} ({anuncio.user?.email ?? '—'})
                                    </span>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                    <button
                                        type="button"
                                        onClick={() => onAprobarAnuncio(anuncio)}
                                        className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-700 text-blanco text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                                    >
                                        <CheckCircle2 className="w-3.5 h-3.5" />
                                        Aprobar y activar
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-sm text-borde-oscuro/65 m-0 py-2">
                        No hay ningún anuncio pendiente de revisión en este momento.
                    </p>
                )}
            </section>
        </div>
    );
}
