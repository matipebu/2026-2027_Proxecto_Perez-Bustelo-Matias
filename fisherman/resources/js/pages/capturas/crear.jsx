import React from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import MainLayout from '@/layouts/mainLayout';
import Button from '@/components/comunes/Button';

export default function FormularioCaptura({ punto, captura = null }) {
    const isEditing = Boolean(captura);

    const { data, setData, post, processing } = useForm({
        _method: isEditing ? 'put' : 'post',
        punto_id: captura?.punto_id || punto?.id || '',
        especie: captura?.especie || '',
        peso: captura?.peso || '',
        tamano: captura?.tamano || '',
        fecha: captura?.fecha || '',
        imagen: null,
    });

    const submit = (e) => {
        e.preventDefault();
        if (isEditing) {
            post(`/capturas/${captura.id}`);
        } else {
            post('/capturas');
        }
    };

    const tituloPunto = captura?.punto?.nombre || punto?.nombre || 'Illa de Arousa';
    const coordenadasPunto = captura?.punto?.coordenadas || punto?.coordenadas || "42° 33' 31.7'' N, 8° 50' 03.9'' W";

    return (
        <section className="flex flex-col w-full flex-1 p-4 md:p-8 max-w-6xl mx-auto gap-6 bg-fondo">
            <Head title={isEditing ? `Editar Captura - ${captura.especie}` : `Nueva Captura - ${tituloPunto}`} />

            <header className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 m-0 p-0">
                <section className="flex flex-col gap-1 m-0 p-0">
                    <h1 className="text-2xl md:text-3xl font-bold text-cabecera m-0">
                        {isEditing ? `Editar Captura - ${tituloPunto}` : `Captura - ${tituloPunto}`}
                    </h1>
                    <p className="text-xs text-borde-oscuro/80 m-0">
                        Posición escogida - {coordenadasPunto}
                    </p>
                </section>

                <section className="hidden md:flex items-center gap-3 m-0 p-0">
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
                </section>
            </header>

            {/* Formulario de dos columnas */}
            <form id="form-captura" onSubmit={submit} className="flex flex-col lg:flex-row gap-6 w-full m-0 p-0">
                
                {/* Columna Izquierda: Datos */}
                <fieldset className="flex flex-col gap-4 flex-1 bg-blanco p-6 rounded-md border border-borde-oscuro/10 shadow-sm m-0 min-w-0">
                    
                    <span className="flex flex-col gap-1.5">
                        <label htmlFor="punto_id" className="text-xs font-bold text-cabecera">
                            Punto de captura
                        </label>
                        <select 
                            id="punto_id"
                            value={data.punto_id}
                            onChange={e => setData('punto_id', e.target.value)}
                            className="bg-blanco border border-borde-oscuro/40 rounded py-2.5 px-3 text-sm text-borde-oscuro focus:outline-none focus:border-cabecera"
                        >
                            <option value="">Selecciona un punto...</option>
                            <option value="1">Illa de Arousa</option>
                            <option value="2">Praia do Terrón</option>
                        </select>
                    </span>

                    <span className="flex flex-col gap-1.5">
                        <label htmlFor="especie" className="text-xs font-bold text-cabecera">
                            Especie
                        </label>
                        <select 
                            id="especie"
                            value={data.especie}
                            onChange={e => setData('especie', e.target.value)}
                            className="bg-blanco border border-borde-oscuro/40 rounded py-2.5 px-3 text-sm text-borde-oscuro focus:outline-none focus:border-cabecera"
                        >
                            <option value="">Selecciona especie...</option>
                            <option value="Dorada">Dorada</option>
                            <option value="Lubina">Lubina</option>
                            <option value="Sargo">Sargo</option>
                        </select>
                    </span>

                    <span className="grid grid-cols-2 gap-4">
                        <span className="flex flex-col gap-1.5">
                            <label htmlFor="peso" className="text-xs font-bold text-cabecera">
                                Peso (kg)
                            </label>
                            <input 
                                id="peso"
                                type="text"
                                placeholder="1,4"
                                value={data.peso}
                                onChange={e => setData('peso', e.target.value)}
                                className="bg-blanco border border-borde-oscuro/40 rounded py-2.5 px-3 text-sm text-borde-oscuro focus:outline-none focus:border-cabecera"
                            />
                        </span>
                        <span className="flex flex-col gap-1.5">
                            <label htmlFor="tamano" className="text-xs font-bold text-cabecera">
                                Tamaño (cm)
                            </label>
                            <input 
                                id="tamano"
                                type="text"
                                placeholder="38"
                                value={data.tamano}
                                onChange={e => setData('tamano', e.target.value)}
                                className="bg-blanco border border-borde-oscuro/40 rounded py-2.5 px-3 text-sm text-borde-oscuro focus:outline-none focus:border-cabecera"
                            />
                        </span>
                    </span>

                    <span className="flex flex-col gap-1.5">
                        <label htmlFor="fecha" className="text-xs font-bold text-cabecera">
                            Fecha
                        </label>
                        <input 
                            id="fecha"
                            type="text"
                            placeholder="02/08/2026"
                            value={data.fecha}
                            onChange={e => setData('fecha', e.target.value)}
                            className="bg-blanco border border-borde-oscuro/40 rounded py-2.5 px-3 text-sm text-borde-oscuro focus:outline-none focus:border-cabecera"
                        />
                    </span>

                </fieldset>

                {/* Columna Derecha: Fotografía */}
                <fieldset className="flex flex-col gap-3 lg:w-100 bg-blanco p-6 rounded-md border border-borde-oscuro/10 shadow-sm m-0 h-max">
                    <legend className="text-xs font-bold text-cabecera px-1">
                        Fotografía
                    </legend>
                    
                    <label className="flex flex-col items-center justify-center border-[1.5px] border-dashed border-cabecera rounded-md p-6 gap-4 cursor-pointer hover:bg-fondo/50 transition-colors bg-blanco min-h-[200px]">
                        
                        {/* Si ya tiene imagen guardada al editar y no subió una nueva, la mostramos */}
                        {captura?.imagenUrl && !data.imagen ? (
                            <figure className="w-28 h-28 m-0 rounded-md overflow-hidden border border-borde-oscuro/20">
                                <img src={captura.imagenUrl} alt={captura.especie} className="w-full h-full object-cover" />
                            </figure>
                        ) : (
                            <figure className="w-[72px] h-18 rounded-md bg-[#A5D8E8] text-blanco flex items-center justify-center m-0">
                                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                            </figure>
                        )}
                        
                        <span className="bg-blanco border border-cabecera text-cabecera font-medium px-6 py-2 rounded text-sm shadow-sm text-center">
                            {data.imagen ? data.imagen.name : (isEditing ? 'Cambiar imagen' : 'Escoger fichero')}
                        </span>
                        
                        <input 
                            type="file" 
                            className="hidden" 
                            accept="image/png, image/jpeg, image/webp"
                            onChange={e => setData('imagen', e.target.files[0])}
                        />

                        <small className="text-[10px] text-[#A5D8E8] text-center m-0 uppercase tracking-wide">
                            JPG, PNG ou WebP · máximo 2 MB
                        </small>
                    </label>
                </fieldset>

            </form>

            {/* Botones inferiores (solo visibles en Móvil) */}
            <section className="flex md:hidden gap-3 w-full m-0 p-0 pt-2">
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
            </section>
        </section>
    );
}

FormularioCaptura.layout = (page) => <MainLayout>{page}</MainLayout>;