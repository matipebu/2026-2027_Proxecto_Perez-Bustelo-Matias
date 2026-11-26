import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import { AlertTriangle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

/**
 * MODAL BASE DE CONFIRMACIÓN (Reutilizable para acciones críticas)
 *
 * @param {object} props
 * @param {boolean} props.abierto - Controla si el modal está visible.
 * @param {string} props.titulo - Título principal del diálogo.
 * @param {string} [props.descripcion] - Texto explicativo de la acción.
 * @param {string} [props.advertencia] - Mensaje destacado de advertencia adicional (ej. borrado en cascada).
 * @param {string} [props.textoConfirmar='Confirmar'] - Etiqueta del botón de confirmación.
 * @param {string} [props.textoCancelar='Cancelar'] - Etiqueta del botón de cancelar.
 * @param {'peligro'|'aviso'} [props.variante='peligro'] - Estilo visual de la alerta.
 * @param {boolean} [props.cargando=false] - Muestra estado de carga y bloquea acciones mientras se procesa.
 * @param {Function} props.onConfirmar - Callback ejecutado al confirmar.
 * @param {Function} props.onCancelar - Callback ejecutado al cancelar o cerrar el modal.
 */
export function ModalConfirmacion({
    abierto,
    titulo,
    descripcion,
    advertencia,
    textoConfirmar = 'Confirmar',
    textoCancelar = 'Cancelar',
    variante = 'peligro',
    cargando = false,
    onConfirmar,
    onCancelar,
}) {
    const esPeligro = variante === 'peligro';

    return (
        <Dialog
            open={abierto}
            onOpenChange={(open) => {
                if (!open && !cargando) {
                    onCancelar?.();
                }
            }}
        >
            <DialogContent className="bg-blanco border border-borde-oscuro/15 rounded-xl shadow-xl sm:max-w-md p-6">
                <DialogHeader className="flex flex-col sm:flex-row items-center sm:items-start gap-4 text-center sm:text-left">
                    <span
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                            esPeligro
                                ? 'bg-red-100 text-red-600'
                                : 'bg-amber-100 text-amber-600'
                        }`}
                    >
                        <AlertTriangle className="h-5 w-5" />
                    </span>

                    <div className="flex flex-col gap-1.5">
                        <DialogTitle className="text-lg font-bold text-cabecera leading-snug">
                            {titulo}
                        </DialogTitle>
                        {descripcion && (
                            <DialogDescription className="text-sm text-borde-oscuro/75 leading-relaxed">
                                {descripcion}
                            </DialogDescription>
                        )}
                    </div>
                </DialogHeader>

                {advertencia && (
                    <div
                        role="alert"
                        className="mt-1 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-left text-xs font-medium text-red-800"
                    >
                        <AlertTriangle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
                        <span>{advertencia}</span>
                    </div>
                )}

                <DialogFooter className="mt-4 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
                    <button
                        type="button"
                        disabled={cargando}
                        onClick={onCancelar}
                        className="px-4 py-2 rounded-md border border-borde-oscuro/20 bg-blanco text-sm font-medium text-borde-oscuro hover:bg-fondo transition-colors disabled:opacity-50 cursor-pointer"
                    >
                        {textoCancelar}
                    </button>

                    <button
                        type="button"
                        disabled={cargando}
                        onClick={onConfirmar}
                        className={`px-4 py-2 rounded-md text-sm font-medium text-blanco shadow-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer ${
                            esPeligro
                                ? 'bg-red-600 hover:bg-red-700'
                                : 'bg-amber-600 hover:bg-amber-700'
                        }`}
                    >
                        {cargando && <Loader2 className="h-4 w-4 animate-spin" />}
                        {textoConfirmar}
                    </button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

/**
 * Helper interno compartido para ejecutar peticiones DELETE con estado de carga.
 */
function ModalEliminacion({ recurso, url, mensajeError, onCerrar, onEliminado, ...propsModal }) {
    const [eliminando, setEliminando] = useState(false);

    const confirmar = () => {
        if (!recurso || !url) return;

        setEliminando(true);
        router.delete(url, {
            preserveScroll: true,
            onSuccess: () => {
                onEliminado?.(recurso);
                onCerrar?.();
            },
            onError: () => {
                toast.error(mensajeError);
            },
            onFinish: () => {
                setEliminando(false);
            },
        });
    };

    return (
        <ModalConfirmacion
            abierto={Boolean(recurso)}
            textoCancelar="Cancelar"
            variante="peligro"
            cargando={eliminando}
            onConfirmar={confirmar}
            onCancelar={onCerrar}
            {...propsModal}
        />
    );
}

/**
 * MODAL DE ELIMINACIÓN DE PUNTO (Advierte si existen capturas asociadas)
 */
export function ModalEliminarPunto({ punto, onCerrar, onEliminado }) {
    const totalCapturas = Number(punto?.capturas_count ?? 0);
    const tieneCapturas = totalCapturas > 0;

    const advertencia = tieneCapturas
        ? `Este punto tiene ${totalCapturas} ${
              totalCapturas === 1 ? 'captura registrada' : 'capturas registradas'
          }. Si lo eliminas, también se eliminarán permanentemente ${
              totalCapturas === 1 ? 'esa captura y su fotografía' : 'todas sus capturas y fotografías'
          }.`
        : null;

    return (
        <ModalEliminacion
            recurso={punto}
            url={punto ? `/puntos/${punto.id}` : null}
            titulo={`¿Eliminar punto "${punto?.nombre ?? ''}"?`}
            descripcion="Esta acción no se puede deshacer y eliminará el punto de tu mapa."
            advertencia={advertencia}
            textoConfirmar={tieneCapturas ? 'Sí, eliminar punto y capturas' : 'Sí, eliminar punto'}
            mensajeError="No se pudo eliminar el punto. Inténtalo de nuevo."
            onCerrar={onCerrar}
            onEliminado={onEliminado}
        />
    );
}

/**
 * MODAL DE ELIMINACIÓN DE CAPTURA
 */
export function ModalEliminarCaptura({ captura, onCerrar, onEliminado }) {
    return (
        <ModalEliminacion
            recurso={captura}
            url={captura ? `/capturas/${captura.id}` : null}
            titulo={`¿Eliminar captura de ${captura?.especie ?? ''}?`}
            descripcion="Esta acción no se puede deshacer. Se eliminará el registro de la captura y su fotografía asociada."
            textoConfirmar="Sí, eliminar"
            mensajeError="No se pudo eliminar la captura. Inténtalo de nuevo."
            onCerrar={onCerrar}
            onEliminado={onEliminado}
        />
    );
}
