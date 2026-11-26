import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { Search, Plus } from 'lucide-react';
import { CardCaptura } from '@/components/comunes/Cards';
import { ModalEliminarCaptura } from '@/components/comunes/Modales';
import MainLayout from '@/layouts/mainLayout';

export default function CapturasIndex({ capturas = [], puntos = [], puntoSeleccion = null }) {
    const [busqueda, setBusqueda] = useState('');
    const [puntoFiltro, setPuntoFiltro] = useState(puntoSeleccion ? String(puntoSeleccion) : '');
    const [capturaAEliminar, setCapturaAEliminar] = useState(null);

    const capturasFiltradas = capturas.filter((captura) => {
        const coincideTexto = captura.especie.toLowerCase().includes(busqueda.toLowerCase());
        const coincidePunto = !puntoFiltro || String(captura.punto_id) === String(puntoFiltro);
        return coincideTexto && coincidePunto;
    });

    const urlNuevaCaptura = puntoFiltro
        ? `/capturas/crear?punto=${puntoFiltro}`
        : '/capturas/crear';

    return (
        <section className="flex flex-col w-full flex-1 p-4 md:p-8 max-w-7xl mx-auto gap-6 bg-fondo">
            <Head title="Capturas de pesca" />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <h2 className="text-2xl md:text-3xl font-bold text-cabecera m-0">
                    Capturas
                </h2>

                <Link
                    href={urlNuevaCaptura}
                    className="self-start sm:self-auto bg-principal hover:bg-cabecera text-blanco px-4 py-2 rounded text-sm font-medium transition-colors shadow-sm flex items-center gap-2"
                >
                    <Plus className="w-4 h-4" />
                    Nueva captura
                </Link>
            </div>

            {/* Barra de filtros: Búsqueda por nombre y selector por punto de pesca */}
            <div className="flex flex-col sm:flex-row gap-4 w-full m-0 p-0">
                <span className="flex flex-col gap-1.5 flex-1">
                    <label htmlFor="buscar" className="text-xs font-bold text-cabecera uppercase tracking-wider">
                        Buscar captura
                    </label>
                    <span className="relative flex items-center w-full">
                        <Search className="absolute left-3 w-4 h-4 text-borde-oscuro/50" />
                        <input
                            id="buscar"
                            type="text"
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                            placeholder="Buscar por especie (ej: Dorada, Lubina...)"
                            className="w-full bg-blanco border border-borde-oscuro/20 rounded-md py-2 pl-9 pr-3 text-sm text-borde-oscuro focus:outline-none focus:border-principal shadow-sm"
                        />
                    </span>
                </span>

                <span className="flex flex-col gap-1.5 sm:w-72">
                    <label htmlFor="punto" className="text-xs font-bold text-cabecera uppercase tracking-wider">
                        Punto de pesca
                    </label>
                    <select
                        id="punto"
                        value={puntoFiltro}
                        onChange={(e) => setPuntoFiltro(e.target.value)}
                        className="w-full bg-blanco border border-borde-oscuro/20 rounded-md py-2 px-3 text-sm text-borde-oscuro focus:outline-none focus:border-principal shadow-sm cursor-pointer"
                    >
                        <option value="">Todos los puntos</option>
                        {puntos.map((punto) => (
                            <option key={punto.id} value={punto.id}>
                                {punto.nombre}
                            </option>
                        ))}
                    </select>
                </span>
            </div>

            {/* Listado dinámico de capturas */}
            <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 list-none m-0 p-0 pr-3 w-full max-h-[62vh] overflow-y-auto scrollbar-thin">
                {capturasFiltradas.length > 0 ? (
                    capturasFiltradas.map((captura) => (
                        <CardCaptura
                            key={captura.id}
                            especie={captura.especie}
                            fecha={captura.fecha}
                            peso={captura.peso}
                            tamano={captura.tamano}
                            imagenUrl={captura.imagenUrl}
                            urlEditar={`/capturas/${captura.id}/editar`}
                            accionEliminar={() => setCapturaAEliminar(captura)}
                        />
                    ))
                ) : (
                    <li className="col-span-full py-12 text-center text-borde-oscuro/60">
                        {capturas.length === 0
                            ? 'Aún no tienes capturas registradas.'
                            : 'No se encontraron capturas con los filtros aplicados.'}
                    </li>
                )}
            </ul>

            <ModalEliminarCaptura
                captura={capturaAEliminar}
                onCerrar={() => setCapturaAEliminar(null)}
            />
        </section>
    );
}

CapturasIndex.layout = (page) => <MainLayout>{page}</MainLayout>;
