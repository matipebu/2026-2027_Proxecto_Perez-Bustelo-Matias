import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { CardCaptura } from '@/components/comunes/Cards';
import MainLayout from '@/layouts/mainLayout';

export default function CapturasIndex({ punto, capturas = [] }) {
    return (
        <section className="flex flex-col w-full flex-1 p-4 md:p-8 max-w-7xl mx-auto gap-6 bg-fondo">
            <Head title={`Capturas - ${punto?.nombre || ''}`} />
            
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 m-0 p-0">
                <h2 className="text-2xl md:text-3xl font-bold text-cabecera m-0">
                    Capturas
                </h2>

                <Link 
                    href={`/capturas/crear`} 
                    className="bg-cabecera hover:bg-principal text-blanco text-center text-sm font-medium py-2.5 px-4 rounded-lg shadow-sm transition-colors w-full sm:w-auto"
                >
                    + Nueva Captura
                </Link>
            </div>

            <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 list-none m-0 pr-2 w-full max-h-[70vh] overflow-y-auto scrollbar-thin">
                {capturas.length > 0 ? (
                    capturas.map((captura) => (
                        <CardCaptura 
                            key={captura.id}
                            especie={captura.especie}
                            fecha={captura.fecha}
                            peso={captura.peso}
                            tamano={captura.tamano}
                            imagenUrl={captura.imagenUrl}
                            urlEditar={`/capturas/crear`}
                            accionEliminar={() => console.log("Eliminar captura", captura.id)}
                        />
                    ))
                ) : (
                    <>
                        <CardCaptura 
                            especie="PEZ"
                            fecha="10/12/2026"
                            peso="1,4 kg"
                            tamano="30cm"
                            imagenUrl="https://picsum.photos/seed/pesca1/400/400"
                            urlEditar={`/capturas/crear`}
                            accionEliminar={() => alert('Eliminar captura')}
                        />
                        <CardCaptura 
                            especie="Dorada"
                            fecha="10/12/2026"
                            peso="1,4 kg"
                            tamano="30cm"
                            imagenUrl="https://picsum.photos/seed/pesca1/400/400"
                            urlEditar="#"
                            accionEliminar={() => alert('Eliminar captura')}
                        />
                        <CardCaptura 
                            especie="Dorada"
                            fecha="10/12/2026"
                            peso="1,4 kg"
                            tamano="30cm"
                            imagenUrl="https://picsum.photos/seed/pesca1/400/400"
                            urlEditar="#"
                            accionEliminar={() => alert('Eliminar captura')}
                        />
                        <CardCaptura 
                            especie="Dorada"
                            fecha="10/12/2026"
                            peso="1,4 kg"
                            tamano="30cm"
                            imagenUrl="https://picsum.photos/seed/pesca1/400/400"
                            urlEditar="#"
                            accionEliminar={() => alert('Eliminar captura')}
                        />
                        <CardCaptura 
                            especie="Dorada"
                            fecha="10/12/2026"
                            peso="1,4 kg"
                            tamano="30cm"
                            imagenUrl="https://picsum.photos/seed/pesca1/400/400"
                            urlEditar="#"
                            accionEliminar={() => alert('Eliminar captura')}
                        />
                        <CardCaptura 
                            especie="Dorada"
                            fecha="10/12/2026"
                            peso="1,4 kg"
                            tamano="30cm"
                            imagenUrl="https://picsum.photos/seed/pesca1/400/400"
                            urlEditar="#"
                            accionEliminar={() => alert('Eliminar captura')}
                        />
                        <CardCaptura 
                            especie="Dorada"
                            fecha="10/12/2026"
                            peso="1,4 kg"
                            tamano="30cm"
                            imagenUrl="https://picsum.photos/seed/pesca1/400/400"
                            urlEditar="#"
                            accionEliminar={() => alert('Eliminar captura')}
                        />
                        <CardCaptura 
                            especie="Dorada"
                            fecha="10/12/2026"
                            peso="1,4 kg"
                            tamano="30cm"
                            imagenUrl="https://picsum.photos/seed/pesca1/400/400"
                            urlEditar="#"
                            accionEliminar={() => alert('Eliminar captura')}
                        />
                        <CardCaptura 
                            especie="Dorada"
                            fecha="10/12/2026"
                            peso="1,4 kg"
                            tamano="30cm"
                            imagenUrl="https://picsum.photos/seed/pesca1/400/400"
                            urlEditar="#"
                            accionEliminar={() => alert('Eliminar captura')}
                        />
                        <CardCaptura 
                            especie="Dorada"
                            fecha="10/12/2026"
                            peso="1,4 kg"
                            tamano="30cm"
                            imagenUrl="https://picsum.photos/seed/pesca1/400/400"
                            urlEditar="#"
                            accionEliminar={() => alert('Eliminar captura')}
                        />
                        <CardCaptura 
                            especie="Dorada"
                            fecha="10/12/2026"
                            peso="1,4 kg"
                            tamano="30cm"
                            imagenUrl="https://picsum.photos/seed/pesca1/400/400"
                            urlEditar="#"
                            accionEliminar={() => alert('Eliminar captura')}
                        />
                    </>
                )}
            </ul>
        </section>
    );
}

CapturasIndex.layout = (page) => <MainLayout>{page}</MainLayout>;