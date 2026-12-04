import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import { Search, Save } from 'lucide-react';
import { toast } from 'sonner';

/**
 * Fila editable de suscripción para modificar estado o fecha de vencimiento.
 */
function FilaSuscripcion({ suscripcion }) {
    const [estadoPago, setEstadoPago] = useState(suscripcion.estado_pago);
    const [fechaFin, setFechaFin] = useState(suscripcion.fecha_fin_raw || '');
    const [guardando, setGuardando] = useState(false);

    const hayCambios =
        estadoPago !== suscripcion.estado_pago ||
        fechaFin !== (suscripcion.fecha_fin_raw || '');

    const guardarCambios = () => {
        setGuardando(true);
        router.patch(
            `/admin/suscripciones/${suscripcion.id}`,
            {
                estado_pago: estadoPago,
                fecha_fin: fechaFin || null,
            },
            {
                preserveScroll: true,
                onError: () => toast.error('No se pudo actualizar la suscripción.'),
                onFinish: () => setGuardando(false),
            }
        );
    };

    return (
        <tr className="table w-full table-fixed hover:bg-fondo/30 transition-colors">
            <td className="w-[24%] py-3 px-4">
                <div className="flex flex-col">
                    <span className="font-bold text-cabecera">{suscripcion.user?.name ?? '—'}</span>
                    <span className="text-xs text-borde-oscuro/70">{suscripcion.user?.email ?? '—'}</span>
                </div>
            </td>
            <td className="w-[10%] py-3 px-4 text-xs uppercase font-bold text-cabecera">
                {suscripcion.tipo}
            </td>
            <td className="w-[14%] py-3 px-4">
                <select
                    value={estadoPago}
                    onChange={(e) => setEstadoPago(e.target.value)}
                    className="bg-fondo border border-borde-oscuro/20 rounded py-1 px-2 text-xs font-medium text-cabecera focus:outline-none focus:border-principal cursor-pointer"
                >
                    <option value="activa">Activa</option>
                    <option value="cancelada">Cancelada</option>
                    <option value="impagada">Impagada</option>
                </select>
            </td>
            <td className="w-[12%] py-3 px-4 text-xs text-borde-oscuro/75">
                {suscripcion.fecha_inicio}
            </td>
            <td className="w-[15%] py-3 px-4">
                <input
                    type="date"
                    value={fechaFin}
                    onChange={(e) => setFechaFin(e.target.value)}
                    className="bg-fondo border border-borde-oscuro/20 rounded py-1 px-2 text-xs text-borde-oscuro focus:outline-none focus:border-principal"
                />
            </td>
            <td className="w-[13%] py-3 px-4 text-xs text-borde-oscuro/60 font-mono truncate">
                {suscripcion.stripe_id || '—'}
            </td>
            <td className="w-[12%] py-3 px-4 text-right">
                <button
                    type="button"
                    disabled={!hayCambios || guardando}
                    onClick={guardarCambios}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-principal hover:bg-cabecera text-blanco text-xs font-bold transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                    <Save className="w-3.5 h-3.5" />
                    Guardar
                </button>
            </td>
        </tr>
    );
}

/**
 * Listado y control administrativo de suscripciones de usuarios.
 */
export default function AdminSuscripciones({ suscripciones = [] }) {
    const [busqueda, setBusqueda] = useState('');
    const [estadoFiltro, setEstadoFiltro] = useState('');

    const filtradas = suscripciones.filter((s) => {
        const texto = busqueda.toLowerCase();
        const coincideTexto =
            (s.user?.name || '').toLowerCase().includes(texto) ||
            (s.user?.email || '').toLowerCase().includes(texto) ||
            (s.stripe_id || '').toLowerCase().includes(texto);
        const coincideEstado = !estadoFiltro || s.estado_pago === estadoFiltro;
        return coincideTexto && coincideEstado;
    });

    return (
        <section className="flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row gap-3">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-borde-oscuro/50" />
                <input
                    type="text"
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    placeholder="Buscar por usuario, correo o ID de Stripe..."
                    className="w-full bg-blanco border border-borde-oscuro/20 rounded-md py-2 pl-9 pr-3 text-sm text-borde-oscuro focus:outline-none focus:border-principal shadow-sm"
                />

                <select
                    value={estadoFiltro}
                    onChange={(e) => setEstadoFiltro(e.target.value)}
                    className="sm:w-56 bg-blanco border border-borde-oscuro/20 rounded-md py-2 px-3 text-sm text-borde-oscuro focus:outline-none focus:border-principal shadow-sm cursor-pointer"
                >
                    <option value="">Todos los estados</option>
                    <option value="activa">Activas</option>
                    <option value="cancelada">Canceladas</option>
                    <option value="impagada">Impagadas</option>
                </select>
            </div>

            <table className="w-full text-left border-collapse text-sm bg-blanco rounded-xl border border-borde-oscuro/10 shadow-sm overflow-hidden block">
                <thead className="table w-full table-fixed bg-fondo/60">
                    <tr className="border-b border-borde-oscuro/10 text-xs uppercase tracking-wider text-cabecera">
                        <th className="w-[24%] py-3 px-4 font-bold">Usuario</th>
                        <th className="w-[10%] py-3 px-4 font-bold">Plan</th>
                        <th className="w-[14%] py-3 px-4 font-bold">Estado</th>
                        <th className="w-[12%] py-3 px-4 font-bold">Inicio</th>
                        <th className="w-[15%] py-3 px-4 font-bold">Fin</th>
                        <th className="w-[13%] py-3 px-4 font-bold">Referencia</th>
                        <th className="w-[12%] py-3 px-4 font-bold text-right">Acciones</th>
                    </tr>
                </thead>
                <tbody className="block max-h-[47vh] overflow-y-auto scrollbar-thin divide-y divide-borde-oscuro/10">
                    {filtradas.length > 0 ? (
                        filtradas.map((sub) => (
                            <FilaSuscripcion key={sub.id} suscripcion={sub} />
                        ))
                    ) : (
                        <tr className="table w-full table-fixed">
                            <td colSpan="7" className="py-8 text-center text-borde-oscuro/60">
                                No hay suscripciones que coincidan con los filtros.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </section>
    );
}
