import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { Store, Plus, Pencil, Trash2, MapPin, Phone, Clock, Globe, Tag } from 'lucide-react';
import { toast } from 'sonner';
import MainLayout from '@/layouts/mainLayout';
import { ModalConfirmacion } from '@/components/comunes/Modales';
import SelectorUbicacionNegocio from '@/components/negocios/SelectorUbicacionNegocio';

const CATEGORIAS_SUGERIDAS = [
    'Cebo vivo',
    'Cebo artificial',
    'Cañas y carretes',
    'Anzuelos y aparejos',
    'Alquiler de embarcaciones',
    'Reparación',
    'Ropa náutica',
];

const ESTILOS_ESTADO = {
    pendiente: {
        texto: 'Pendiente de revisión',
        clase: 'bg-amber-100 text-amber-800 border-amber-200',
    },
    activo: {
        texto: 'Activo en el mapa',
        clase: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    },
    finalizado: {
        texto: 'Finalizado',
        clase: 'bg-slate-200 text-slate-700 border-slate-300',
    },
};

export default function NegociosIndex({ anuncios = [] }) {
    const [anuncioEditando, setAnuncioEditando] = useState(anuncios[0] ?? null);
    const [mostrandoFormulario, setMostrandoFormulario] = useState(anuncios.length === 0);
    const [anuncioAEliminar, setAnuncioAEliminar] = useState(null);
    const [eliminando, setEliminando] = useState(false);
    const [nuevaCategoria, setNuevaCategoria] = useState('');
    const [previewImagen, setPreviewImagen] = useState(anuncios[0]?.imagenUrl ?? null);

    const crearEstadoInicial = (anuncio = null) => ({
        _method: anuncio ? 'put' : 'post',
        nombre_negocio: anuncio?.nombre_negocio ?? '',
        tipo_paquete: anuncio?.tipo_paquete ?? 'basico',
        direccion: anuncio?.direccion ?? '',
        lat: anuncio?.coordenadas?.lat ?? anuncio?.coordenadas?.[0] ?? '',
        lng: anuncio?.coordenadas?.lng ?? anuncio?.coordenadas?.[1] ?? '',
        telefono: anuncio?.telefono ?? '',
        horario: anuncio?.horario ?? '',
        categorias: anuncio?.categorias ?? [],
        descripcion: anuncio?.descripcion ?? '',
        web: anuncio?.web ?? '',
        oferta: anuncio?.oferta ?? '',
        imagen: null,
    });

    const { data, setData, post, processing, errors, clearErrors } = useForm(
        crearEstadoInicial(anuncios[0] ?? null)
    );

    const abrirNuevoAnuncio = () => {
        setAnuncioEditando(null);
        setPreviewImagen(null);
        clearErrors();
        setData(crearEstadoInicial(null));
        setMostrandoFormulario(true);
    };

    const abrirEdicion = (anuncio) => {
        setAnuncioEditando(anuncio);
        setPreviewImagen(anuncio.imagenUrl ?? null);
        clearErrors();
        setData(crearEstadoInicial(anuncio));
        setMostrandoFormulario(true);
    };

    const toggleCategoria = (cat) => {
        const actuales = data.categorias || [];
        if (actuales.includes(cat)) {
            setData('categorias', actuales.filter((c) => c !== cat));
        } else {
            setData('categorias', [...actuales, cat]);
        }
    };

    const agregarCategoriaPersonalizada = () => {
        const limpia = nuevaCategoria.trim();
        if (!limpia) return;
        if (!(data.categorias || []).includes(limpia)) {
            setData('categorias', [...(data.categorias || []), limpia]);
        }
        setNuevaCategoria('');
    };

    const manejarCambioImagen = (e) => {
        const archivo = e.target.files?.[0] || null;
        setData('imagen', archivo);
        if (archivo) {
            setPreviewImagen(URL.createObjectURL(archivo));
        }
    };

    const guardarAnuncio = (e) => {
        e.preventDefault();

        const url = anuncioEditando ? `/negocios/${anuncioEditando.id}` : '/negocios';

        post(url, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setMostrandoFormulario(false);
            },
        });
    };

    const confirmarEliminacion = () => {
        if (!anuncioAEliminar) return;

        setEliminando(true);
        router.delete(`/negocios/${anuncioAEliminar.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                if (anuncioEditando?.id === anuncioAEliminar.id) {
                    setAnuncioEditando(null);
                    setMostrandoFormulario(false);
                }
                setAnuncioAEliminar(null);
            },
            onError: () => toast.error('No se pudo eliminar el anuncio.'),
            onFinish: () => setEliminando(false),
        });
    };

    const todasCategorias = Array.from(
        new Set([...CATEGORIAS_SUGERIDAS, ...(data.categorias || [])])
    );

    return (
        <section className="flex flex-col w-full flex-1 p-4 md:p-8 max-w-7xl mx-auto gap-6 bg-fondo">
            <Head title="Mi Negocio" />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-xl bg-cabecera text-blanco flex items-center justify-center shadow-sm">
                        <Store className="w-5 h-5" />
                    </span>
                    <div>
                        <h2 className="text-2xl md:text-3xl font-bold text-cabecera m-0 leading-tight">
                            Gestión de mi negocio
                        </h2>
                        <p className="text-xs text-borde-oscuro/70 m-0">
                            Configura tu ficha comercial, servicios y la ubicación exacta en el mapa
                        </p>
                    </div>
                </div>

                {!mostrandoFormulario && (
                    <button
                        type="button"
                        onClick={abrirNuevoAnuncio}
                        className="self-start sm:self-auto bg-principal hover:bg-cabecera text-blanco px-4 py-2 rounded text-sm font-medium transition-colors shadow-sm flex items-center gap-2 cursor-pointer"
                    >
                        <Plus className="w-4 h-4" />
                        Nuevo anuncio
                    </button>
                )}
            </div>

            {/* Listado de anuncios propios */}
            {anuncios.length > 0 && (
                <ul className="grid grid-cols-1 lg:grid-cols-2 gap-4 m-0 p-0 list-none">
                    {anuncios.map((anuncio) => {
                        const infoEstado = ESTILOS_ESTADO[anuncio.estado] || {
                            texto: anuncio.estado,
                            clase: 'bg-fondo text-borde-oscuro',
                        };

                        return (
                            <li
                                key={anuncio.id}
                                className="bg-blanco rounded-xl border border-borde-oscuro/10 shadow-sm p-5 flex flex-col gap-3 justify-between"
                            >
                                <div className="flex flex-col gap-2.5">
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <h3 className="text-lg font-bold text-cabecera m-0">
                                                {anuncio.nombre_negocio}
                                            </h3>
                                            <p className="text-xs text-borde-oscuro/65 m-0 mt-0.5">
                                                Paquete: <strong className="uppercase">{anuncio.tipo_paquete}</strong> · Vigencia: {anuncio.fecha_fin_contrato}
                                            </p>
                                        </div>
                                        <span
                                            className={`text-[11px] font-bold uppercase px-2.5 py-1 rounded-full border shrink-0 ${infoEstado.clase}`}
                                        >
                                            {infoEstado.texto}
                                        </span>
                                    </div>

                                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-borde-oscuro/80">
                                        <span className="flex items-center gap-1">
                                            <MapPin className="w-3.5 h-3.5 text-punto-seleccionado" />
                                            {anuncio.direccion}
                                        </span>
                                        {anuncio.telefono && (
                                            <span className="flex items-center gap-1">
                                                <Phone className="w-3.5 h-3.5 text-principal" />
                                                {anuncio.telefono}
                                            </span>
                                        )}
                                        {anuncio.horario && (
                                            <span className="flex items-center gap-1">
                                                <Clock className="w-3.5 h-3.5 text-principal" />
                                                {anuncio.horario}
                                            </span>
                                        )}
                                        {anuncio.web && (
                                            <span className="flex items-center gap-1">
                                                <Globe className="w-3.5 h-3.5 text-principal" />
                                                {anuncio.web}
                                            </span>
                                        )}
                                    </div>

                                    {anuncio.oferta && (
                                        <p className="m-0 rounded bg-punto-seleccionado/10 px-3 py-1.5 text-xs font-bold text-punto-seleccionado">
                                            Oferta: {anuncio.oferta}
                                        </p>
                                    )}
                                </div>

                                <div className="flex gap-2.5 pt-2 border-t border-borde-oscuro/10">
                                    <button
                                        type="button"
                                        onClick={() => abrirEdicion(anuncio)}
                                        className="flex-1 py-2 px-3 rounded border border-cabecera text-cabecera hover:bg-cabecera/5 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                                    >
                                        <Pencil className="w-3.5 h-3.5" />
                                        Editar ficha y dirección
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setAnuncioAEliminar(anuncio)}
                                        className="py-2 px-3 rounded border border-alerta-borde text-alerta-borde hover:bg-alerta-fondo text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                        Eliminar
                                    </button>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}

            {/* Formulario de creación / edición */}
            {mostrandoFormulario && (
                <form
                    onSubmit={guardarAnuncio}
                    className="bg-blanco rounded-xl border border-borde-oscuro/10 shadow-sm p-5 md:p-6 flex flex-col gap-6"
                >
                    <div className="flex items-center justify-between gap-3 border-b border-borde-oscuro/10 pb-3">
                        <div>
                            <h3 className="text-xl font-bold text-cabecera m-0">
                                {anuncioEditando
                                    ? `Editando "${anuncioEditando.nombre_negocio}"`
                                    : 'Nuevo anuncio comercial'}
                            </h3>
                            <p className="text-xs text-borde-oscuro/70 m-0">
                                Completa los datos y sitúa tu tienda en el mapa usando el buscador o haciendo clic.
                            </p>
                        </div>

                        {anuncios.length > 0 && (
                            <button
                                type="button"
                                onClick={() => setMostrandoFormulario(false)}
                                className="text-xs font-bold text-borde-oscuro/70 hover:text-cabecera cursor-pointer bg-transparent border-none"
                            >
                                Cerrar formulario
                            </button>
                        )}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Columna izquierda: Datos comerciales */}
                        <fieldset className="flex flex-col gap-4 m-0 p-0 border-none min-w-0">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="flex flex-col gap-1.5">
                                    <label htmlFor="nombre_negocio" className="text-xs font-bold text-cabecera">
                                        Nombre del negocio *
                                    </label>
                                    <input
                                        id="nombre_negocio"
                                        type="text"
                                        value={data.nombre_negocio}
                                        onChange={(e) => setData('nombre_negocio', e.target.value)}
                                        placeholder="Náutica Ría Azul"
                                        className="bg-fondo border border-borde-oscuro/20 rounded py-2 px-3 text-sm text-borde-oscuro focus:outline-none focus:border-principal"
                                        required
                                    />
                                    {errors.nombre_negocio && (
                                        <span className="text-xs text-red-600">{errors.nombre_negocio}</span>
                                    )}
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <label htmlFor="tipo_paquete" className="text-xs font-bold text-cabecera">
                                        Paquete *
                                    </label>
                                    <select
                                        id="tipo_paquete"
                                        value={data.tipo_paquete}
                                        onChange={(e) => setData('tipo_paquete', e.target.value)}
                                        className="bg-fondo border border-borde-oscuro/20 rounded py-2 px-3 text-sm text-borde-oscuro focus:outline-none focus:border-principal cursor-pointer"
                                    >
                                        <option value="basico">Básico (30 € / mes)</option>
                                        <option value="destacado">Destacado (100 € / mes)</option>
                                    </select>
                                    {errors.tipo_paquete && (
                                        <span className="text-xs text-red-600">{errors.tipo_paquete}</span>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="flex flex-col gap-1.5">
                                    <label htmlFor="telefono" className="text-xs font-bold text-cabecera">
                                        Teléfono
                                    </label>
                                    <input
                                        id="telefono"
                                        type="tel"
                                        value={data.telefono}
                                        onChange={(e) => setData('telefono', e.target.value)}
                                        placeholder="986 00 00 00"
                                        className="bg-fondo border border-borde-oscuro/20 rounded py-2 px-3 text-sm text-borde-oscuro focus:outline-none focus:border-principal"
                                    />
                                    {errors.telefono && (
                                        <span className="text-xs text-red-600">{errors.telefono}</span>
                                    )}
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <label htmlFor="web" className="text-xs font-bold text-cabecera">
                                        Sitio web
                                    </label>
                                    <input
                                        id="web"
                                        type="url"
                                        value={data.web}
                                        onChange={(e) => setData('web', e.target.value)}
                                        placeholder="https://www.mitienda.es"
                                        className="bg-fondo border border-borde-oscuro/20 rounded py-2 px-3 text-sm text-borde-oscuro focus:outline-none focus:border-principal"
                                    />
                                    {errors.web && (
                                        <span className="text-xs text-red-600">{errors.web}</span>
                                    )}
                                </div>
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="horario" className="text-xs font-bold text-cabecera">
                                    Horario comercial
                                </label>
                                <input
                                    id="horario"
                                    type="text"
                                    value={data.horario}
                                    onChange={(e) => setData('horario', e.target.value)}
                                    placeholder="Lunes a sábado de 9:30 a 20:00"
                                    className="bg-fondo border border-borde-oscuro/20 rounded py-2 px-3 text-sm text-borde-oscuro focus:outline-none focus:border-principal"
                                />
                                {errors.horario && (
                                    <span className="text-xs text-red-600">{errors.horario}</span>
                                )}
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="oferta" className="text-xs font-bold text-cabecera">
                                    Oferta o promoción destacada
                                </label>
                                <input
                                    id="oferta"
                                    type="text"
                                    value={data.oferta}
                                    onChange={(e) => setData('oferta', e.target.value)}
                                    placeholder="10 % de descuento en cebo vivo mostrando la app"
                                    className="bg-fondo border border-borde-oscuro/20 rounded py-2 px-3 text-sm text-borde-oscuro focus:outline-none focus:border-principal"
                                />
                                {errors.oferta && (
                                    <span className="text-xs text-red-600">{errors.oferta}</span>
                                )}
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="descripcion" className="text-xs font-bold text-cabecera">
                                    Descripción de servicios
                                </label>
                                <textarea
                                    id="descripcion"
                                    rows="3"
                                    value={data.descripcion}
                                    onChange={(e) => setData('descripcion', e.target.value)}
                                    placeholder="Venta de material para pesca desde costa y embarcación..."
                                    className="bg-fondo border border-borde-oscuro/20 rounded py-2 px-3 text-sm text-borde-oscuro focus:outline-none focus:border-principal resize-none"
                                />
                                {errors.descripcion && (
                                    <span className="text-xs text-red-600">{errors.descripcion}</span>
                                )}
                            </div>

                            {/* Categorías */}
                            <div className="flex flex-col gap-2">
                                <span className="text-xs font-bold text-cabecera flex items-center gap-1">
                                    <Tag className="w-3.5 h-3.5" />
                                    Categorías
                                </span>
                                <div className="flex flex-wrap gap-1.5">
                                    {todasCategorias.map((cat) => {
                                        const activa = (data.categorias || []).includes(cat);
                                        return (
                                            <button
                                                key={cat}
                                                type="button"
                                                onClick={() => toggleCategoria(cat)}
                                                className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                                                    activa
                                                        ? 'bg-cabecera text-blanco border-cabecera'
                                                        : 'bg-fondo text-cabecera border-borde-oscuro/20 hover:border-principal'
                                                }`}
                                            >
                                                {cat}
                                            </button>
                                        );
                                    })}
                                </div>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={nuevaCategoria}
                                        onChange={(e) => setNuevaCategoria(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                agregarCategoriaPersonalizada();
                                            }
                                        }}
                                        placeholder="Añadir otra categoría..."
                                        className="flex-1 bg-fondo border border-borde-oscuro/20 rounded py-1.5 px-3 text-xs text-borde-oscuro focus:outline-none focus:border-principal"
                                    />
                                    <button
                                        type="button"
                                        onClick={agregarCategoriaPersonalizada}
                                        className="px-3 py-1.5 rounded border border-cabecera text-cabecera text-xs font-bold hover:bg-cabecera/5 cursor-pointer"
                                    >
                                        Añadir
                                    </button>
                                </div>
                            </div>

                            {/* Imagen del negocio */}
                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="imagen" className="text-xs font-bold text-cabecera">
                                    Fotografía del local
                                </label>
                                <input
                                    id="imagen"
                                    type="file"
                                    accept="image/*"
                                    onChange={manejarCambioImagen}
                                    className="text-xs text-borde-oscuro file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-xs file:font-bold file:bg-cabecera file:text-blanco hover:file:bg-principal cursor-pointer"
                                />
                                {previewImagen && (
                                    <img
                                        src={previewImagen}
                                        alt="Vista previa del negocio"
                                        className="mt-1 h-28 w-48 object-cover rounded border border-borde-oscuro/15"
                                    />
                                )}
                                {errors.imagen && (
                                    <span className="text-xs text-red-600">{errors.imagen}</span>
                                )}
                            </div>
                        </fieldset>

                        {/* Columna derecha: Selector de ubicación y dirección */}
                        <div className="flex flex-col gap-4">
                            <SelectorUbicacionNegocio
                                direccion={data.direccion}
                                lat={data.lat}
                                lng={data.lng}
                                errores={errors}
                                onChangeDireccion={(val) => setData('direccion', val)}
                                onChangeCoordenadas={(nuevaLat, nuevaLng) =>
                                    setData((prev) => ({
                                        ...prev,
                                        lat: nuevaLat,
                                        lng: nuevaLng,
                                    }))
                                }
                            />
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-3 border-t border-borde-oscuro/10">
                        {anuncios.length > 0 && (
                            <button
                                type="button"
                                onClick={() => setMostrandoFormulario(false)}
                                className="px-5 py-2.5 rounded border border-cabecera text-cabecera hover:bg-cabecera/5 text-sm font-medium transition-colors cursor-pointer"
                            >
                                Cancelar
                            </button>
                        )}
                        <button
                            type="submit"
                            disabled={processing}
                            className="px-6 py-2.5 rounded bg-cabecera hover:bg-principal text-blanco text-sm font-bold shadow-sm transition-colors disabled:opacity-50 cursor-pointer"
                        >
                            {processing
                                ? 'Guardando...'
                                : anuncioEditando
                                  ? 'Guardar cambios'
                                  : 'Enviar anuncio a revisión'}
                        </button>
                    </div>
                </form>
            )}

            <ModalConfirmacion
                abierto={Boolean(anuncioAEliminar)}
                titulo={`¿Eliminar anuncio "${anuncioAEliminar?.nombre_negocio ?? ''}"?`}
                descripcion="Esta acción eliminará el anuncio y dejará de mostrarse en el mapa."
                textoConfirmar="Sí, eliminar"
                cargando={eliminando}
                onConfirmar={confirmarEliminacion}
                onCancelar={() => setAnuncioAEliminar(null)}
            />
        </section>
    );
}

NegociosIndex.layout = (page) => <MainLayout>{page}</MainLayout>;
