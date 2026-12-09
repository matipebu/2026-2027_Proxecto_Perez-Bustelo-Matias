import React, { useEffect, useState } from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import MainLayout from '@/layouts/mainLayout';
import Button from '@/components/comunes/Button';
import {comprobarRequerido,crearValidador,mostrarErroresServidor,validarFormulario} from '@/lib/validacion';

const capturaFields = [
    {
        name: 'punto_id',
        fn: comprobarRequerido('Selecciona un punto de pesca.'),
    },
    {
        name: 'especie',
        fn: comprobarRequerido('Introduce la especie capturada.'),
    },
    {
        name: 'peso',
        fn: crearValidador(
            (v) => v === '' || v === null || Number(v) >= 0,
            'El peso no puede ser negativo.',
        ),
    },
    {
        name: 'tamano',
        fn: crearValidador(
            (v) => v === '' || v === null || Number(v) >= 0,
            'El tamaño no puede ser negativo.',
        ),
    },
    {
        name: 'fecha',
        fn: comprobarRequerido('Selecciona la fecha de captura.'),
    },
];

export default function FormularioCaptura({ puntos = [], puntoId = null, captura = null }) {
    const isEditing = Boolean(captura);

    const { data, setData, post, processing, clearErrors } = useForm({
        _method: isEditing ? 'put' : 'post',
        punto_id: captura?.punto_id || puntoId || (puntos[0]?.id ?? ''),
        especie: captura?.especie || '',
        peso: captura?.peso || '',
        tamano: captura?.tamano || '',
        fecha: captura?.fecha || new Date().toISOString().split('T')[0],
        imagen: null,
    });

    //Preview a la hora de subir una imagen
    const [previewUrl, setPreviewUrl] = useState(null);

    useEffect(() => {
        if (!data.imagen) {
            setPreviewUrl(null);
            return;
        }

        const objectUrl = URL.createObjectURL(data.imagen);
        setPreviewUrl(objectUrl);

        return () => URL.revokeObjectURL(objectUrl);
    }, [data.imagen]);

    const imagenMostrada = previewUrl || captura?.imagenUrl || null;

    const submit = (e) => {
        e.preventDefault();
        if (!validarFormulario(capturaFields, data, clearErrors)) return;
        if (isEditing) {
            post(`/capturas/${captura.id}`, {
                forceFormData: true,
                onError: mostrarErroresServidor,
            });
        } else {
            post('/capturas', {
                forceFormData: true,
                onError: mostrarErroresServidor,
            });
        }
    };

    const puntoSeleccionado = puntos.find(p => String(p.id) === String(data.punto_id)) || captura?.punto;
    const tituloPunto = puntoSeleccionado?.nombre || 'Punto de pesca';
    const coordenadasPunto = puntoSeleccionado?.coordenadas
        ? `${Number(puntoSeleccionado.coordenadas.lat ?? puntoSeleccionado.coordenadas[0]).toFixed(4)}º N, ${Number(puntoSeleccionado.coordenadas.lng ?? puntoSeleccionado.coordenadas[1]).toFixed(4)}º W`
        : 'Ubicación registrada';

    return (
        <section className="flex flex-col w-full flex-1 p-4 md:p-8 max-w-6xl mx-auto gap-6 bg-fondo">
            <Head title={isEditing ? `Editar Captura - ${captura.especie}` : `Nueva Captura - ${tituloPunto}`} />

            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 m-0 p-0">
                <span className="flex flex-col gap-1 m-0 p-0">
                    <h1 className="text-2xl md:text-3xl font-bold text-cabecera m-0">
                        {isEditing ? `Editar Captura - ${captura.especie}` : `Nueva Captura - ${tituloPunto}`}
                    </h1>
                    <p className="text-xs text-borde-oscuro/80 m-0">
                        {tituloPunto} · {coordenadasPunto}
                    </p>
                </span>

                <div className="hidden md:flex items-center gap-3 m-0 p-0">
                    <Link 
                        href="/capturas" 
                        className="bg-transparent border border-cabecera text-cabecera hover:bg-cabecera/5 px-5 py-2.5 rounded text-sm font-medium transition-colors"
                    >
                        Cancelar
                    </Link>
                    <Button 
                        type="submit" 
                        form="form-captura"
                        disabled={processing}
                        className="bg-cabecera hover:bg-principal text-blanco px-5 py-2.5 rounded text-sm font-medium shadow-sm transition-colors border-none cursor-pointer"
                    >
                        {isEditing ? 'Actualizar Captura' : 'Guardar Captura'}
                    </Button>
                </div>
            </div>

            {/* Formulario de dos columnas */}
            <form id="form-captura" onSubmit={submit} noValidate className="flex flex-col lg:flex-row gap-6 w-full m-0 p-0">
                
                {/* Columna Izquierda: Datos */}
                <fieldset className="flex flex-col gap-4 flex-1 bg-blanco p-6 rounded-md border border-borde-oscuro/10 shadow-sm m-0 min-w-0">
                    
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="punto_id" className="text-xs font-bold text-cabecera">
                            Punto de pesca
                        </label>
                        <select 
                            id="punto_id"
                            value={data.punto_id}
                            onChange={e => setData('punto_id', e.target.value)}
                            className="bg-blanco border border-borde-oscuro/40 rounded py-2.5 px-3 text-sm text-borde-oscuro focus:outline-none focus:border-cabecera cursor-pointer"
                            required
                        >
                            <option value="">Selecciona un punto...</option>
                            {puntos.map(punto => (
                                <option key={punto.id} value={punto.id}>
                                    {punto.nombre}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="especie" className="text-xs font-bold text-cabecera">
                            Especie
                        </label>
                        <input
                            id="especie"
                            type="text"
                            list="lista-especies"
                            value={data.especie}
                            onChange={e => setData('especie', e.target.value)}
                            placeholder="Ej: Dorada, Lubina, Sargo..."
                            className="bg-blanco border border-borde-oscuro/40 rounded py-2.5 px-3 text-sm text-borde-oscuro focus:outline-none focus:border-cabecera"
                            required
                        />
                        <datalist id="lista-especies">
                            <option value="Dorada" />
                            <option value="Lubina" />
                            <option value="Sargo" />
                            <option value="Pulpo" />
                            <option value="Calamar" />
                            <option value="Sepia" />
                            <option value="Pinto / Maragota" />
                            <option value="Dentón" />
                            <option value="Lenguado" />
                            <option value="Xarda / Caballa" />
                        </datalist>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="peso" className="text-xs font-bold text-cabecera">
                                Peso (kg)
                            </label>
                            <input 
                                id="peso"
                                type="number"
                                step="0.01"
                                placeholder="1.40"
                                value={data.peso}
                                onChange={e => setData('peso', e.target.value)}
                                className="bg-blanco border border-borde-oscuro/40 rounded py-2.5 px-3 text-sm text-borde-oscuro focus:outline-none focus:border-cabecera"
                            />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="tamano" className="text-xs font-bold text-cabecera">
                                Tamaño (cm)
                            </label>
                            <input 
                                id="tamano"
                                type="number"
                                step="0.1"
                                placeholder="38"
                                value={data.tamano}
                                onChange={e => setData('tamano', e.target.value)}
                                className="bg-blanco border border-borde-oscuro/40 rounded py-2.5 px-3 text-sm text-borde-oscuro focus:outline-none focus:border-cabecera"
                            />
                        </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="fecha" className="text-xs font-bold text-cabecera">
                            Fecha de captura
                        </label>
                        <input 
                            id="fecha"
                            type="date"
                            value={data.fecha}
                            onChange={e => setData('fecha', e.target.value)}
                            className="bg-blanco border border-borde-oscuro/40 rounded py-2.5 px-3 text-sm text-borde-oscuro focus:outline-none focus:border-cabecera"
                            required
                        />
                    </div>

                </fieldset>

                {/* Columna Derecha: Fotografía */}
                <fieldset className="flex flex-col gap-3 lg:w-100 bg-blanco p-6 rounded-md border border-borde-oscuro/10 shadow-sm m-0 h-max">
                    <legend className="text-xs font-bold text-cabecera px-1">
                        Fotografía
                    </legend>
                    
                    <label className="flex flex-col items-center justify-center border-[1.5px] border-dashed border-cabecera rounded-md p-6 gap-4 cursor-pointer hover:bg-fondo/50 transition-colors bg-blanco min-h-50">
                        
                        {/* Si hay una imagen seleccionada o ya guardada al editar, mostramos la vista previa */}
                        {imagenMostrada ? (
                            <figure className="w-28 h-28 m-0 rounded-md overflow-hidden border border-borde-oscuro/20">
                                <img
                                    src={imagenMostrada}
                                    alt={data.especie || captura?.especie || 'Vista previa de la captura'}
                                    className="w-full h-full object-cover"
                                />
                            </figure>
                        ) : (
                            <figure className="w-18 h-18 rounded-md bg-[#A5D8E8] text-blanco flex items-center justify-center m-0">
                                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                            </figure>
                        )}
                        
                        <span className="bg-blanco border border-cabecera text-cabecera font-medium px-6 py-2 rounded text-sm shadow-sm text-center">
                            {data.imagen ? data.imagen.name : (isEditing ? 'Cambiar imagen' : 'Escoger fichero')}
                        </span>
                        
                        <input 
                            type="file" 
                            className="sr-only" 
                            accept="image/png, image/jpeg, image/webp"
                            onChange={e => setData('imagen', e.target.files?.[0] ?? null)}
                        />

                        <small className="text-[10px] text-[#A5D8E8] text-center m-0 uppercase tracking-wide">
                            JPG, PNG o WebP · máximo 2 MB
                        </small>
                    </label>
                </fieldset>

            </form>

            {/* Botones inferiores (solo visibles en Móvil) */}
            <div className="flex md:hidden gap-3 w-full m-0 p-0 pt-2">
                <Link 
                    href="/capturas" 
                    className="flex-1 bg-transparent border border-cabecera text-cabecera hover:bg-cabecera/5 py-2.5 rounded text-sm font-medium transition-colors text-center"
                >
                    Cancelar
                </Link>
                <Button 
                    type="submit" 
                    form="form-captura"
                    disabled={processing}
                    className="flex-1 bg-cabecera hover:bg-principal text-blanco py-2.5 rounded text-sm font-medium shadow-sm transition-colors text-center justify-center border-none"
                >
                    {isEditing ? 'Actualizar Captura' : 'Guardar Captura'}
                </Button>
            </div>
        </section>
    );
}

FormularioCaptura.layout = (page) => <MainLayout>{page}</MainLayout>;
