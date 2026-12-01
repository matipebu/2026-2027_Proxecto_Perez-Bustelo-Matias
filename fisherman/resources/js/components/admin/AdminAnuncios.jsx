import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import { Search, CheckCircle2, PauseCircle, Trash2, MapPin, Phone, Globe } from 'lucide-react';
import { toast } from 'sonner';
import { ModalConfirmacion } from '@/components/comunes/Modales';

const ESTILOS_ESTADO = {
    pendiente: 'bg-amber-100 text-amber-800 border-amber-200',
    activo: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    finalizado: 'bg-slate-200 text-slate-700 border-slate-300',
};

/**
 * Moderación y gestión de anuncios de negocios desde el panel admin.
 */
export default function AdminAnuncios({ anuncios = [] }) {
    const [busqueda, setBusqueda] = useState('');
    const [estadoFiltro, setEstadoFiltro] = useState('');
    const [anuncioAEliminar, setAnuncioAEliminar] = useState(null);
    const [procesando, setProcesando] = useState(false);

    const anunciosFiltrados = anuncios.filter((anuncio) => {
        const texto = busqueda.toLowerCase();
        const coincideTexto =
            anuncio.nombre_negocio.toLowerCase().includes(texto) ||
            (anuncio.direccion || '').toLowerCase().includes(texto) ||
            (anuncio.user?.name || '').toLowerCase().includes(texto);
        const coincideEstado = !estadoFiltro || anuncio.estado === estadoFiltro;
        return coincideTexto && coincideEstado;
    });

    const cambiarEstado = (anuncio, nuevoEstado) => {
        router.patch(
            `/admin/anuncios/${anuncio.id}/estado`,
            { estado: nuevoEstado },
            {
                preserveScroll: true,
                onError: () => toast.error('No se pudo actualizar el estado del anuncio.'),
            }
        );
    };

    const confirmarEliminacion = () => {
        if (!anuncioAEliminar) return;

        setProcesando(true);
        router.delete(`/admin/anuncios/${anuncioAEliminar.id}`, {
            preserveScroll: true,
            onSuccess: () => setAnuncioAEliminar(null),
            onError: () => toast.error('No se pudo eliminar el anuncio.'),
            onFinish: () => setProcesando(false),
        });
    };

    return (
        <div className="flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-borde-oscuro/50" />
                    <input
                        type="text"
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        placeholder="Buscar negocio, dirección o propietario..."
                        className="w-full bg-blanco border border-borde-oscuro/20 rounded-md py-2 pl-9 pr-3 text-sm text-borde-oscuro focus:outline-none focus:border-principal shadow-sm"
                    />
                </div>

                <select
                    value={estadoFiltro}
                    onChange={(e) => setEstadoFiltro(e.target.value)}
                    className="sm:w-56 bg-blanco border border-borde-oscuro/20 rounded-md py-2 px-3 text-sm text-borde-oscuro focus:outline-none focus:border-principal shadow-sm cursor-pointer"
                >
                    <option value="">Todos los estados</option>
                    <option value="pendiente">Pendientes</option>
                    <option value="activo">Activos</option>
                    <option value="finalizado">Finalizados</option>
                </select>
            </div>

            {anunciosFiltrados.length > 0 ? (
                <ul className="grid grid-cols-1 lg:grid-cols-2 gap-4 m-0 p-0 list-none">
                    {anunciosFiltrados.map((anuncio) => (
                        <li
                            key={anuncio.id}
                            className="bg-blanco rounded-xl border border-borde-oscuro/10 shadow-sm p-4 flex flex-col gap-3 justify-between"
                        >
                            <div className="flex flex-col gap-2">
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <h3 className="text-base font-bold text-cabecera m-0">
                                            {anuncio.nombre_negocio}
                                        </h3>
                                        <p className="text-xs text-borde-oscuro/70 m-0 mt-0.5">
                                            Titular: {anuncio.user?.name ?? '—'} ({anuncio.user?.email ?? '—'})
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-1.5 shrink-0">
                                        <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded-full bg-principal/10 text-principal">
                                            {anuncio.tipo_paquete}
                                        </span>
                                        <span
                                            className={`text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${
                                                ESTILOS_ESTADO[anuncio.estado] || 'bg-fondo text-borde-oscuro'
                                            }`}
                                        >
                                            {anuncio.estado}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-borde-oscuro/80">
                                    <span className="flex items-center gap-1">
                                        <MapPin className="w-3.5 h-3.5 text-principal" />
                                        {anuncio.direccion}
                                    </span>
                                    {anuncio.telefono && (
                                        <span className="flex items-center gap-1">
                                            <Phone className="w-3.5 h-3.5 text-principal" />
                                            {anuncio.telefono}
                                        </span>
                                    )}
                                    {anuncio.web && (
                                        <a
                                            href={anuncio.web}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="flex items-center gap-1 text-principal hover:underline"
                                        >
                                            <Globe className="w-3.5 h-3.5" />
                                            Web
                                        </a>
                                    )}
                                </div>

                                {anuncio.descripcion && (
                                    <p className="text-xs text-borde-oscuro/75 m-0 line-clamp-2">
                                        {anuncio.descripcion}
                                    </p>
                                )}

                                {anuncio.categorias?.length > 0 && (
                                    <div className="flex flex-wrap gap-1.5">
                                        {anuncio.categorias.map((cat) => (
                                            <span
                                                key={cat}
                                                className="text-[11px] px-2 py-0.5 rounded bg-fondo text-cabecera font-medium"
                                            >
                                                {cat}
                                            </span>
                                        ))}
                                    </div>
                                )}

                                <p className="text-[11px] text-borde-oscuro/60 m-0">
                                    Fin de contrato: <strong>{anuncio.fecha_fin_texto}</strong>
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-2 pt-2 border-t border-borde-oscuro/10">
                                {anuncio.estado !== 'activo' && (
                                    <button
                                        type="button"
                                        onClick={() => cambiarEstado(anuncio, 'activo')}
                                        className="flex-1 min-w-28 py-1.5 px-3 rounded bg-emerald-600 hover:bg-emerald-700 text-blanco text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                                    >
                                        <CheckCircle2 className="w-3.5 h-3.5" />
                                        Activar
                                    </button>
                                )}

                                {anuncio.estado !== 'finalizado' && (
                                    <button
                                        type="button"
                                        onClick={() => cambiarEstado(anuncio, 'finalizado')}
                                        className="flex-1 min-w-28 py-1.5 px-3 rounded border border-borde-oscuro/25 bg-blanco hover:bg-fondo text-borde-oscuro text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                                    >
                                        <PauseCircle className="w-3.5 h-3.5" />
                                        Finalizar
                                    </button>
                                )}

                                <button
                                    type="button"
                                    onClick={() => setAnuncioAEliminar(anuncio)}
                                    className="py-1.5 px-3 rounded border border-alerta-borde text-alerta-borde hover:bg-alerta-fondo text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                                >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    Eliminar
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            ) : (
                <div className="bg-blanco rounded-xl border border-borde-oscuro/10 p-10 text-center text-sm text-borde-oscuro/60">
                    No hay anuncios que coincidan con los filtros seleccionados.
                </div>
            )}

            <ModalConfirmacion
                abierto={Boolean(anuncioAEliminar)}
                titulo={`¿Eliminar anuncio "${anuncioAEliminar?.nombre_negocio ?? ''}"?`}
                descripcion="Se borrará este anuncio de la plataforma de forma permanente."
                textoConfirmar="Sí, eliminar anuncio"
                cargando={procesando}
                onConfirmar={confirmarEliminacion}
                onCancelar={() => setAnuncioAEliminar(null)}
            />
        </div>
    );
}
