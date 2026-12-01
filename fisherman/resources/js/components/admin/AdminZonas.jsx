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
        <tr className="hover:bg-fondo/30 transition-colors">
            <td className="py-2.5 px-4 text-xs text-borde-oscuro/60 font-mono">
                #{zona.id}
            </td>
            <td className="py-2.5 px-4">
                <input
                    type="text"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    className="w-full max-w-md bg-fondo border border-borde-oscuro/20 rounded py-1.5 px-2.5 text-sm text-cabecera font-medium focus:outline-none focus:border-principal"
                />
            </td>
            <td className="py-2.5 px-4 text-xs font-bold text-cabecera">
                {zona.puntos_count} puntos
            </td>
            <td className="py-2.5 px-4 text-right">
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
        <div className="flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-borde-oscuro/50" />
                    <input
                        type="text"
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        placeholder="Buscar zona..."
                        className="w-full bg-blanco border border-borde-oscuro/20 rounded-md py-2 pl-9 pr-3 text-sm text-borde-oscuro focus:outline-none focus:border-principal shadow-sm"
                    />
                </div>

                <button
                    type="button"
                    disabled={recalculando || puntosSinZona === 0}
                    onClick={recalcular}
                    className="bg-cabecera hover:bg-principal text-blanco px-4 py-2 rounded-md text-xs font-bold transition-colors shadow-sm inline-flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shrink-0"
                >
                    <RefreshCw className={`w-4 h-4 ${recalculando ? 'animate-spin' : ''}`} />
                    {puntosSinZona > 0
                        ? `Detectar zonas pendientes (${puntosSinZona})`
                        : 'Todos los puntos tienen zona'}
                </button>
            </div>

            <div className="bg-blanco rounded-xl border border-borde-oscuro/10 shadow-sm overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                    <thead>
                        <tr className="border-b border-borde-oscuro/10 bg-fondo/60 text-xs uppercase tracking-wider text-cabecera">
                            <th className="py-3 px-4 font-bold w-20">ID</th>
                            <th className="py-3 px-4 font-bold">Nombre de la zona</th>
                            <th className="py-3 px-4 font-bold">Puntos asignados</th>
                            <th className="py-3 px-4 font-bold text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-borde-oscuro/10">
                        {zonasFiltradas.length > 0 ? (
                            zonasFiltradas.map((zona) => (
                                <FilaZona key={zona.id} zona={zona} />
                            ))
                        ) : (
                            <tr>
                                <td colSpan="4" className="py-8 text-center text-borde-oscuro/60">
                                    No se encontraron zonas con ese nombre.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
