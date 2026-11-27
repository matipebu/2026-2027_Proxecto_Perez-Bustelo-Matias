import React from 'react';

const TIPOS_PUNTO = [
    { value: 'playa', label: 'Playa' },
    { value: 'roca', label: 'Roca' },
    { value: 'puerto', label: 'Puerto' },
    { value: 'embarcacion', label: 'Embarcación' },
];

export default function FormularioPunto({
    modo,
    coordenadas,
    data,
    setData,
    errors,
    zonas,
    processing,
    onSubmit,
    onCancelar,
}) {
    const esEdicion = modo === 'editar';

    const textoCoordenadas = coordenadas
        ? `${esEdicion ? 'Posición' : 'Posición escogida'} - ${coordenadas.lat.toFixed(4)}º N, ${coordenadas.lng.toFixed(4)}º W`
        : esEdicion
          ? 'Haz clic en el mapa si deseas cambiar la posición'
          : 'Haz clic en el mapa para posicionar el punto';

    return (
        <article className="relative flex h-full scrollbar-thin flex-col overflow-y-auto rounded-md border border-borde-oscuro/10 bg-blanco p-3 shadow-sm">
            <h2 className="m-0 text-2xl font-bold text-cabecera">
                {esEdicion ? 'Editar Punto' : 'Nuevo Punto'}
            </h2>
            <p
                className={`m-0 text-xs ${
                    !esEdicion && !coordenadas
                        ? 'font-bold text-alerta-borde'
                        : 'text-borde-oscuro'
                }`}
            >
                {textoCoordenadas}
            </p>
            {esEdicion && (
                <p className="m-0 mt-0.5 text-[11px] text-borde-oscuro/60">
                    Puedes hacer clic en el mapa para reubicar este punto.
                </p>
            )}

            <form
                onSubmit={onSubmit}
                className={`flex flex-col gap-4 ${esEdicion ? 'mt-3' : 'mt-4'} m-0 flex-1 pt-0`}
            >
                <fieldset className="m-0 flex min-w-0 flex-col gap-4 border-none p-0">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-cabecera">
                            Nombre del punto
                        </label>
                        <input
                            type="text"
                            value={data.nombre}
                            onChange={(e) => setData('nombre', e.target.value)}
                            placeholder={
                                esEdicion
                                    ? 'Nombre del punto'
                                    : 'Illa de Arousa'
                            }
                            className="rounded border border-borde-oscuro/20 bg-fondo px-3 py-2 text-sm text-borde-oscuro focus:border-principal focus:outline-none"
                            required
                        />
                        {errors.nombre && (
                            <span className="text-xs text-red-500">
                                {errors.nombre}
                            </span>
                        )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-cabecera">
                            Zona
                        </label>
                        <select
                            value={data.zona_id}
                            onChange={(e) => setData('zona_id', e.target.value)}
                            className="cursor-pointer rounded border border-borde-oscuro/20 bg-fondo px-3 py-2 text-sm text-borde-oscuro focus:border-principal focus:outline-none"
                        >
                            <option value="">Selecciona zona...</option>
                            {zonas.map((zona) => (
                                <option key={zona.id} value={zona.id}>
                                    {zona.nombre}
                                </option>
                            ))}
                        </select>
                        {errors.zona_id && (
                            <span className="text-xs text-red-500">
                                {errors.zona_id}
                            </span>
                        )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-cabecera">
                            Notas
                        </label>
                        <textarea
                            value={data.notas}
                            onChange={(e) => setData('notas', e.target.value)}
                            placeholder="Tipo de fondo, cebos, especies..."
                            rows="3"
                            className="resize-none rounded border border-borde-oscuro/20 bg-fondo px-3 py-2 text-sm text-borde-oscuro focus:border-principal focus:outline-none"
                        />
                        {errors.notas && (
                            <span className="text-xs text-red-500">
                                {errors.notas}
                            </span>
                        )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-cabecera">
                            Tipo
                        </label>
                        <select
                            value={data.tipo}
                            onChange={(e) => setData('tipo', e.target.value)}
                            className="cursor-pointer rounded border border-borde-oscuro/20 bg-fondo px-3 py-2 text-sm text-borde-oscuro focus:border-principal focus:outline-none"
                        >
                            <option value="">Selecciona tipo...</option>
                            {TIPOS_PUNTO.map((tipo) => (
                                <option key={tipo.value} value={tipo.value}>
                                    {tipo.label}
                                </option>
                            ))}
                        </select>
                        {errors.tipo && (
                            <span className="text-xs text-red-500">
                                {errors.tipo}
                            </span>
                        )}
                    </div>
                </fieldset>

                <div className="m-0 mt-auto flex gap-3 p-0 pt-4">
                    <button
                        type="button"
                        onClick={onCancelar}
                        className="flex-1 cursor-pointer rounded border border-cabecera bg-transparent py-2.5 text-sm font-medium text-cabecera transition-colors hover:bg-cabecera/5"
                    >
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        disabled={
                            esEdicion ? processing : !coordenadas || processing
                        }
                        className={`flex-1 ${
                            esEdicion
                                ? 'bg-principal hover:bg-cabecera'
                                : 'bg-cabecera hover:bg-principal disabled:cursor-not-allowed'
                        } cursor-pointer rounded border-none py-2.5 text-sm font-medium text-blanco shadow-sm transition-colors disabled:opacity-50`}
                    >
                        {processing
                            ? 'Guardando...'
                            : esEdicion
                              ? 'Guardar cambios'
                              : 'Guardar punto'}
                    </button>
                </div>
            </form>
        </article>
    );
}
