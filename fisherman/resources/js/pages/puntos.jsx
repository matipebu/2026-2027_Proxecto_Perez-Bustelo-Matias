import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { CardPunto } from '@/components/comunes/Cards';
import MainLayout from '@/layouts/mainLayout';

export default function PuntosIndex({ puntos = [] }) {
    return (
        <section className="flex flex-col w-full flex-1 p-4 md:p-8 max-w-7xl mx-auto gap-6 bg-fondo">
            <Head title="Puntos de pesca" />
            
            {/* Título de la sección */}
            <h2 className="text-2xl md:text-3xl font-bold text-cabecera m-0">
                Os meus puntos
            </h2>

            <div className="flex flex-col sm:flex-row gap-4 w-full m-0 p-0">
                <span className="flex flex-col gap-1.5 flex-1">
                    <label htmlFor="buscar" className="text-xs font-bold text-cabecera uppercase tracking-wider">
                        Buscar punto
                    </label>
                    <span className="relative flex items-center w-full">
                        <Search className="absolute left-3 w-4 h-4 text-borde-oscuro/50" />
                        <input 
                            id="buscar"
                            type="text" 
                            placeholder="Playa de Terron" 
                            className="w-full bg-blanco border border-borde-oscuro/20 rounded-md py-2 pl-9 pr-3 text-sm text-borde-oscuro focus:outline-none focus:border-principal shadow-sm"
                        />
                    </span>
                </span>

                <span className="flex flex-col gap-1.5 sm:w-72">
                    <label htmlFor="zona" className="text-xs font-bold text-cabecera uppercase tracking-wider">
                        Zona
                    </label>
                    <select 
                        id="zona"
                        className="w-full bg-blanco border border-borde-oscuro/20 rounded-md py-2 px-3 text-sm text-borde-oscuro focus:outline-none focus:border-principal shadow-sm cursor-pointer"
                    >
                        <option value="">Todas las zonas</option>
                        <option value="arousa">Ría de Arousa</option>
                        <option value="vigo">Ría de Vigo</option>
                    </select>
                </span>
            </div>

            <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 list-none m-0 p-0 w-full max-h-[52vh] overflow-y-auto">
                <CardPunto 
                    titulo="Praia de Samil"
                    subtitulo="Ría de vigo - 4 capturas"
                    urlCapturas="#"
                    urlEditar="#"
                />
                <CardPunto 
                    titulo="Praia de Samil"
                    subtitulo="Ría de vigo - 4 capturas"
                    urlCapturas="#"
                    urlEditar="#"
                />
                <CardPunto 
                    titulo="Praia de Samil"
                    subtitulo="Ría de vigo - 4 capturas"
                    urlCapturas="#"
                    urlEditar="#"
                />
                <CardPunto 
                    titulo="Praia de Samil"
                    subtitulo="Ría de vigo - 4 capturas"
                    urlCapturas="#"
                    urlEditar="#"
                />
                <CardPunto 
                    titulo="Praia de Samil"
                    subtitulo="Ría de vigo - 4 capturas"
                    urlCapturas="#"
                    urlEditar="#"
                />
                <CardPunto 
                    titulo="Praia de Samil"
                    subtitulo="Ría de vigo - 4 capturas"
                    urlCapturas="#"
                    urlEditar="#"
                />
                 <CardPunto 
                    titulo="Praia de Samil"
                    subtitulo="Ría de vigo - 4 capturas"
                    urlCapturas="#"
                    urlEditar="#"
                />
                 <CardPunto 
                    titulo="Praia de Samil"
                    subtitulo="Ría de vigo - 4 capturas"
                    urlCapturas="#"
                    urlEditar="#"
                />
                 <CardPunto 
                    titulo="Praia de Samil"
                    subtitulo="Ría de vigo - 4 capturas"
                    urlCapturas="#"
                    urlEditar="#"
                />
                <CardPunto 
                    titulo="Praia de Samil"
                    subtitulo="Ría de vigo - 4 capturas"
                    urlCapturas="#"
                    urlEditar="#"
                />
                <CardPunto 
                    titulo="Praia de Samil"
                    subtitulo="Ría de vigo - 4 capturas"
                    urlCapturas="#"
                    urlEditar="#"
                />
                <CardPunto 
                    titulo="Praia de Samil"
                    subtitulo="Ría de vigo - 4 capturas"
                    urlCapturas="#"
                    urlEditar="#"
                />
            </ul>
        </section>
    );
}

PuntosIndex.layout = (page) => <MainLayout>{page}</MainLayout>;