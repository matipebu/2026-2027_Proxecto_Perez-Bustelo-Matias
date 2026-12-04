import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import { Search, RefreshCw, Save } from 'lucide-react';
import { toast } from 'sonner';

/**
 * Fila editable para renombrar una zona geográfica.
 */
function FilaZona({ zona }) {
    const [nombre, setNombre] = useState(zona.nombre);
    const [guardando, setGuardando] = useState(false);

    const modificado = nombre.trim() !== '' && nombre !== zona.nombre;

    const guardar = () => {
        setGuardando(true);
        router.patch(
            `/admin/zonas/${zona.id}`,
            { nombre: nombre.trim() },
            {
                preserveScroll: true,
                onError: () => toast.error('No se pudo renombrar la zona.'),
                onFinish: () => setGuardando(false),
            }
        );
    };

    return (
        <tr className="table w-full table-fixed hover:bg-fondo/30 transition-colors">
            <td className="w-1/2 py-2.5 px-4">
                <input
                    type="text"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    className="w-full max-w-md bg-fondo border border-borde-oscuro/20 rounded py-1.5 px-2.5 text-sm text-cabecera font-medium focus:outline-none focus:border-principal"
                />
            </td>
            <td className="w-1/4 py-2.5 px-4 text-xs font-bold text-cabecera">
                {zona.puntos_count} puntos
            </td>
            <td className="w-1/4 py-2.5 px-4 text-right">
                <button
                    type="button"
                    disabled={!modificado || guardando}
                    onClick={guardar}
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
 * Gestión de zonas geográficas PostGIS y recálculo de puntos sin zona.
 */
export default function AdminZonas({ zonas = [], puntosSinZona = 0 }) {
    const [busqueda, setBusqueda] = useState('');
    const [recalculando, setRecalculando] = useState(false);

    const zonasFiltradas = zonas.filter((z) =>
        z.nombre.toLowerCase().includes(busqueda.toLowerCase())
    );

    const recalcular = () => {
        setRecalculando(true);
        router.post(
            '/admin/zonas/recalcular',
            {},
            {
                preserveScroll: true,
                onError: () => toast.error('Error al recalcular las zonas con PostGIS.'),
                onFinish: () => setRecalculando(false),
            }
        );
    };

    return (
        <section className="flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-borde-oscuro/50" />
                    <input
                        type="text"
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        placeholder="Buscar zona..."
                        className="w-full bg-blanco border border-borde-oscuro/20 rounded-md py-2 pl-9 pr-3 text-sm text-borde-oscuro focus:outline-none focus:border-principal shadow-sm"
                    />

            </div>

            <table className="w-full text-left border-collapse text-sm bg-blanco rounded-xl border border-borde-oscuro/10 shadow-sm overflow-hidden block">
                <thead className="table w-full table-fixed bg-fondo/60">
                    <tr className="border-b border-borde-oscuro/10 text-xs uppercase tracking-wider text-cabecera">
                        <th className="w-1/2 py-3 px-4 font-bold">Nombre de la zona</th>
                        <th className="w-1/4 py-3 px-4 font-bold">Puntos asignados</th>
                        <th className="w-1/4 py-3 px-4 font-bold text-right">Acciones</th>
                    </tr>
                </thead>
                <tbody className="block max-h-[47vh] overflow-y-auto scrollbar-thin divide-y divide-borde-oscuro/10">
                    {zonasFiltradas.length > 0 ? (
                        zonasFiltradas.map((zona) => (
                            <FilaZona key={zona.id} zona={zona} />
                        ))
                    ) : (
                        <tr className="table w-full table-fixed">
                            <td colSpan="3" className="py-8 text-center text-borde-oscuro/60">
                                No se encontraron zonas con ese nombre.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </section>
    );
}
