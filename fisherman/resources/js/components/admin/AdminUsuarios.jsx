import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import { Search, Trash2, ShieldCheck, Crown } from 'lucide-react';
import { toast } from 'sonner';
import { ModalConfirmacion } from '@/components/comunes/Modales';

/**
 * Gestión de usuarios, roles y eliminación de cuentas desde el panel admin.
 */
export default function AdminUsuarios({ usuarios = [], usuarioActualId }) {
    const [busqueda, setBusqueda] = useState('');
    const [rolFiltro, setRolFiltro] = useState('');
    const [usuarioAEliminar, setUsuarioAEliminar] = useState(null);
    const [eliminando, setEliminando] = useState(false);

    const usuariosFiltrados = usuarios.filter((u) => {
        const texto = busqueda.toLowerCase();
        const coincideTexto =
            u.name.toLowerCase().includes(texto) ||
            u.email.toLowerCase().includes(texto);
        const coincideRol = !rolFiltro || u.rol === rolFiltro;
        return coincideTexto && coincideRol;
    });

    const cambiarRol = (usuario, nuevoRol) => {
        router.patch(
            `/admin/usuarios/${usuario.id}/rol`,
            { rol: nuevoRol },
            {
                preserveScroll: true,
                onError: () => toast.error('No se pudo actualizar el rol del usuario.'),
            }
        );
    };

    const confirmarEliminacion = () => {
        if (!usuarioAEliminar) return;

        setEliminando(true);
        router.delete(`/admin/usuarios/${usuarioAEliminar.id}`, {
            preserveScroll: true,
            onSuccess: () => setUsuarioAEliminar(null),
            onError: () => toast.error('No se pudo eliminar la cuenta del usuario.'),
            onFinish: () => setEliminando(false),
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
                        placeholder="Buscar por nombre o correo electrónico..."
                        className="w-full bg-blanco border border-borde-oscuro/20 rounded-md py-2 pl-9 pr-3 text-sm text-borde-oscuro focus:outline-none focus:border-principal shadow-sm"
                    />
                </div>

                <select
                    value={rolFiltro}
                    onChange={(e) => setRolFiltro(e.target.value)}
                    className="sm:w-56 bg-blanco border border-borde-oscuro/20 rounded-md py-2 px-3 text-sm text-borde-oscuro focus:outline-none focus:border-principal shadow-sm cursor-pointer"
                >
                    <option value="">Todos los roles</option>
                    <option value="pescador">Pescador</option>
                    <option value="negocio">Negocio</option>
                    <option value="administrador">Administrador</option>
                </select>
            </div>

            <div className="bg-blanco rounded-xl border border-borde-oscuro/10 shadow-sm overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                    <thead>
                        <tr className="border-b border-borde-oscuro/10 bg-fondo/60 text-xs uppercase tracking-wider text-cabecera">
                            <th className="py-3 px-4 font-bold">Usuario</th>
                            <th className="py-3 px-4 font-bold">Rol</th>
                            <th className="py-3 px-4 font-bold">Actividad</th>
                            <th className="py-3 px-4 font-bold">Registro</th>
                            <th className="py-3 px-4 font-bold text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-borde-oscuro/10">
                        {usuariosFiltrados.length > 0 ? (
                            usuariosFiltrados.map((usuario) => {
                                const esYo = usuario.id === usuarioActualId;

                                return (
                                    <tr key={usuario.id} className="hover:bg-fondo/30 transition-colors">
                                        <td className="py-3 px-4">
                                            <div className="flex flex-col">
                                                <div className="flex items-center gap-1.5 flex-wrap">
                                                    <span className="font-bold text-cabecera">
                                                        {usuario.name}
                                                    </span>
                                                    {esYo && (
                                                        <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-cabecera text-blanco">
                                                            Tú
                                                        </span>
                                                    )}
                                                    {usuario.es_premium && (
                                                        <span
                                                            title="Suscripción activa"
                                                            className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 inline-flex items-center gap-1"
                                                        >
                                                            <Crown className="w-3 h-3" />
                                                            Premium
                                                        </span>
                                                    )}
                                                    {usuario.verificado && (
                                                        <ShieldCheck
                                                            className="w-3.5 h-3.5 text-emerald-600"
                                                            title="Correo verificado"
                                                        />
                                                    )}
                                                </div>
                                                <span className="text-xs text-borde-oscuro/70">
                                                    {usuario.email}
                                                </span>
                                            </div>
                                        </td>

                                        <td className="py-3 px-4">
                                            <select
                                                value={usuario.rol === 'admin' ? 'administrador' : usuario.rol}
                                                disabled={esYo}
                                                onChange={(e) => cambiarRol(usuario, e.target.value)}
                                                className="bg-fondo border border-borde-oscuro/20 rounded py-1 px-2 text-xs font-medium text-cabecera focus:outline-none focus:border-principal disabled:opacity-60 cursor-pointer"
                                            >
                                                <option value="pescador">Pescador</option>
                                                <option value="negocio">Negocio</option>
                                                <option value="administrador">Administrador</option>
                                            </select>
                                        </td>

                                        <td className="py-3 px-4 text-xs text-borde-oscuro/80">
                                            <span>{usuario.puntos_count} puntos</span>
                                            {' · '}
                                            <span>{usuario.capturas_count} capturas</span>
                                            {usuario.anuncios_count > 0 && (
                                                <span>{` · ${usuario.anuncios_count} anuncios`}</span>
                                            )}
                                        </td>

                                        <td className="py-3 px-4 text-xs text-borde-oscuro/70">
                                            {usuario.fecha_registro || '—'}
                                        </td>

                                        <td className="py-3 px-4 text-right">
                                            <button
                                                type="button"
                                                disabled={esYo}
                                                onClick={() => setUsuarioAEliminar(usuario)}
                                                title={esYo ? 'No puedes eliminar tu propia cuenta aquí' : 'Eliminar usuario'}
                                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-alerta-borde text-alerta-borde hover:bg-alerta-fondo text-xs font-bold transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                                Eliminar
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })
                        ) : (
                            <tr>
                                <td colSpan="5" className="py-8 text-center text-borde-oscuro/60">
                                    No se encontraron usuarios con esos criterios.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <ModalConfirmacion
                abierto={Boolean(usuarioAEliminar)}
                titulo={`¿Eliminar al usuario "${usuarioAEliminar?.name ?? ''}"?`}
                descripcion="Esta acción eliminará la cuenta permanentemente."
                advertencia={
                    usuarioAEliminar &&
                    (usuarioAEliminar.puntos_count > 0 ||
                        usuarioAEliminar.capturas_count > 0 ||
                        usuarioAEliminar.anuncios_count > 0)
                        ? `También se eliminarán ${usuarioAEliminar.puntos_count} punto(s), ${usuarioAEliminar.capturas_count} captura(s) y ${usuarioAEliminar.anuncios_count} anuncio(s) junto con sus fotografías.`
                        : null
                }
                textoConfirmar="Sí, eliminar usuario"
                cargando={eliminando}
                onConfirmar={confirmarEliminacion}
                onCancelar={() => setUsuarioAEliminar(null)}
            />
        </div>
    );
}
