import React, { useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import { Search, MapPin } from 'lucide-react';
import { CardPunto } from '@/components/comunes/Cards';
import { ModalEliminarPunto } from '@/components/comunes/Modales';
import MainLayout from '@/layouts/mainLayout';

export default function PuntosIndex({
    puntos = [],
    zonas = [],
    esPremium = false,
    limitePuntosGratuito = 10,
}) {
    const { auth } = usePage().props;
    const esPescador = auth?.user?.rol === 'pescador';
    const limiteAlcanzado =
        esPescador && !esPremium && puntos.length >= limitePuntosGratuito;
    const [busqueda, setBusqueda] = useState('');
    const [zonaFiltro, setZonaFiltro] = useState('');
    const [puntoAEliminar, setPuntoAEliminar] = useState(null);

    const puntosFiltrados = puntos.filter((punto) => {
        const coincideTexto = punto.nombre.toLowerCase().includes(busqueda.toLowerCase());
        const coincideZona = !zonaFiltro || String(punto.zona_id) === String(zonaFiltro);
        return coincideTexto && coincideZona;
    });

    return (
        <section className="flex flex-col w-full flex-1 p-4 md:p-8 max-w-7xl mx-auto gap-6 bg-fondo">
            <Head title="Puntos de pesca" />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-baseline gap-3">
                    <h2 className="text-2xl md:text-3xl font-bold text-cabecera m-0">
                        Mis puntos
                    </h2>
                    {esPescador && !esPremium && (
                        <span className="text-xs font-bold text-borde-oscuro/70">
                            {puntos.length}/{limitePuntosGratuito}
                        </span>
                    )}
                </div>
                {esPescador &&
                    (limiteAlcanzado ? (
                        <Link
                            href="/suscripcion"
                            className="self-start sm:self-auto bg-amber-600 hover:bg-amber-700 text-blanco px-4 py-2 rounded text-sm font-medium transition-colors shadow-sm flex items-center gap-2"
                        >
                            Límite {limitePuntosGratuito}/
                            {limitePuntosGratuito} · Hazte Premium
                        </Link>
                    ) : (
                        <Link
                            href="/mapa"
                            className="self-start sm:self-auto bg-principal hover:bg-cabecera text-blanco px-4 py-2 rounded text-sm font-medium transition-colors shadow-sm flex items-center gap-2"
                        >
                            <MapPin className="w-4 h-4" />
                            Nuevo punto en el mapa
                        </Link>
                    ))}
            </div>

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
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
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
                        value={zonaFiltro}
                        onChange={(e) => setZonaFiltro(e.target.value)}
                        className="w-full bg-blanco border border-borde-oscuro/20 rounded-md py-2 px-3 text-sm text-borde-oscuro focus:outline-none focus:border-principal shadow-sm cursor-pointer"
                    >
                        <option value="">Todas las zonas</option>
                        {zonas.map((zona) => (
                            <option key={zona.id} value={zona.id}>
                                {zona.nombre}
                            </option>
                        ))}
                    </select>
                </span>
            </div>

            <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 list-none m-0 p-0 pr-3 w-full max-h-[62vh] overflow-y-auto scrollbar-thin">
                {puntosFiltrados.length > 0 ? (
                    puntosFiltrados.map((punto) => (
                        <CardPunto
                            key={punto.id}
                            titulo={punto.nombre}
                            subtitulo={`${punto.zona?.nombre || 'Sin zona'} · ${punto.capturas_count ?? 0} capturas`}
                            urlCapturas={`/capturas?punto=${punto.id}`}
                            urlEditar={`/mapa/${punto.id}/editar`}
                            accionEliminar={() => setPuntoAEliminar(punto)}
                        />
                    ))
                ) : (
                    <li className="col-span-full py-12 text-center text-borde-oscuro/60">
                        {puntos.length === 0
                            ? 'Aún no tienes puntos de pesca guardados.'
                            : 'No se encontraron puntos con los filtros aplicados.'}
                    </li>
                )}
            </ul>

            <ModalEliminarPunto
                punto={puntoAEliminar}
                onCerrar={() => setPuntoAEliminar(null)}
            />
        </section>
    );
}

PuntosIndex.layout = (page) => <MainLayout>{page}</MainLayout>;