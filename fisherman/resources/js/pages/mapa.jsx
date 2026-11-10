import React, { useState, useRef } from 'react';
import { Head } from '@inertiajs/react';
import { Plus, Minus, Store, Maximize, Minimize } from 'lucide-react';
import MapaLayout from '@/layouts/mapaLayout';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Recreamos tus iconos exactos con Tailwind y SVG inyectados para Leaflet
const createCustomIcon = (svgString) => {
    return new L.DivIcon({
        className: 'bg-transparent border-0',
        html: `<button class="p-1.5 bg-cabecera text-white rounded-full shadow-lg hover:scale-110 hover:bg-[#14586b] transition-all cursor-pointer flex items-center justify-center border-none">
                 ${svgString}
               </button>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
        popupAnchor: [0, -16]
    });
};

const iconFish = createCustomIcon(`<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6Z"/><path d="M18 12v.01"/><path d="M11.52 17c-2.08 2.5-4.48 4-6.52 4-2.54 0-4-1.92-4-4.5 0-2.58 1.46-4.5 4-4.5.68 0 1.34.1 2 .28"/><path d="M11.52 7c-2.08-2.5-4.48-4-6.52-4-2.54 0-4 1.92-4 4.5 0 2.58 1.46 4.5 4 4.5.68 0 1.34-.1 2-.28"/></svg>`);

const iconStore = createCustomIcon(`<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/><path d="M22 7v3a2 2 0 0 1-2 2v0a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12v0a2 2 0 0 1-2-2V7"/></svg>`);

export default function MapaPuntos() {
    const [isFullScreen, setIsFullScreen] = useState(false);
    const mapRef = useRef(null);

    const handleZoomIn = () => mapRef.current?.zoomIn();
    const handleZoomOut = () => mapRef.current?.zoomOut();

    const toggleFullScreen = () => {
        setIsFullScreen(!isFullScreen);
        // Damos tiempo a la animación para recalcular el tamaño del mapa
        setTimeout(() => mapRef.current?.invalidateSize(), 300);
    };

    return (
        // Fragmento de React: inyecta sus hijos directos en el <main> del layout
        <>
            <Head title="Mapa" />
            
            {/* --- SECTION 1: EL MAPA --- */}
            <section 
                className={`relative transition-all duration-300 bg-fondo shrink-0 ${
                    isFullScreen 
                        ? 'fixed inset-0 z-[100] w-screen h-screen' 
                        : 'w-full h-[40vh] md:h-full md:flex-1'
                }`}
            >
                <MapContainer 
                    center={[42.56, -8.82]} 
                    zoom={12} 
                    zoomControl={false} 
                    ref={mapRef}
                    className="absolute inset-0 w-full h-full z-0"
                >
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    <Marker position={[42.58, -8.88]} icon={iconFish}>
                        <Popup>Punto de pesca 1</Popup>
                    </Marker>
                    <Marker position={[42.55, -8.82]} icon={iconFish}>
                        <Popup>Punto de pesca 2</Popup>
                    </Marker>
                    <Marker position={[42.565, -8.81]} icon={iconStore}>
                        <Popup><strong>O Rincón do Pescador</strong><br/>Tienda de pesca.</Popup>
                    </Marker>
                </MapContainer>

                <button className="absolute top-4 left-4 z-10 bg-principal hover:bg-cabecera text-blanco font-medium px-3 py-1.5 text-sm rounded shadow-md flex items-center gap-1.5 transition-colors cursor-pointer border-none">
                    + Novo punto
                </button>

                {/* Controles flotantes de zoom y pantalla completa */}
                <nav className="absolute top-4 right-4 z-10 flex flex-col gap-2">
                    <button 
                        onClick={toggleFullScreen}
                        className="p-1.5 bg-blanco hover:bg-fondo text-cabecera shadow-md rounded border border-borde-oscuro/10 transition-colors cursor-pointer"
                        title={isFullScreen ? "Salir de pantalla completa" : "Ver en pantalla completa"}
                    >
                        {isFullScreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
                    </button>

                    <menu className="flex flex-col shadow-md rounded bg-blanco overflow-hidden p-0 m-0 border border-borde-oscuro/10">
                        <button onClick={handleZoomIn} className="p-1.5 hover:bg-fondo border-b border-borde-oscuro/10 text-cabecera transition-colors cursor-pointer bg-transparent">
                            <Plus className="w-4 h-4" />
                        </button>
                        <button onClick={handleZoomOut} className="p-1.5 hover:bg-fondo text-cabecera transition-colors cursor-pointer bg-transparent border-none">
                            <Minus className="w-4 h-4" />
                        </button>
                    </menu>
                </nav>
            </section>

            {/* --- SECTION 2: EL LISTADO LATERAL --- */}
            {!isFullScreen && (
                <section className="w-full md:w-87.5 h-full bg-fondo p-3 flex flex-col gap-3 border-t md:border-t-0 md:border-l border-borde-oscuro/20 shadow-inner overflow-hidden shrink-0 relative z-20">
                    
                    <article className="border-2 border-punto-seleccionado rounded-md p-2.5 bg-blanco shadow-sm flex flex-col gap-2 shrink-0">
                        <h2 className="text-base font-bold text-cabecera leading-tight m-0">O Rincón do Pescador</h2>
                        
                        <span className="hidden md:flex gap-2.5 items-start">
                            <figure className="w-16 h-16 m-0 bg-fondo rounded border border-borde-oscuro/20 shrink-0 flex items-center justify-center">
                                <Store className="text-borde-oscuro/50 w-5 h-5" />
                            </figure>
                            <span className="flex flex-col gap-1 w-full">
                                <p className="text-[11px] text-borde-oscuro leading-tight m-0">Cebo fresco y natural a diario: coreanos, langostino y más.</p>
                                <button className="mt-1 bg-transparent border border-punto-seleccionado text-punto-seleccionado hover:bg-punto-seleccionado hover:text-blanco px-2 py-0.5 text-[11px] font-medium rounded transition-colors w-full cursor-pointer">
                                    Más info
                                </button>
                            </span>
                        </span>

                        <span className="md:hidden flex flex-col gap-1.5">
                            <span className="inline-block px-2 py-0.5 bg-principal/10 border border-principal rounded-full text-[9px] font-semibold w-max text-principal">
                                Cañas y Carretes
                            </span>
                            <p className="text-[11px] text-borde-oscuro flex flex-col leading-tight m-0">
                                <span className="text-borde-oscuro/60">Dirección</span>
                                <span className="font-medium">Calle mayor bajo A - Vilanova</span>
                            </p>
                            <button className="mt-1 bg-cabecera hover:bg-principal text-blanco font-medium py-1.5 rounded shadow transition-colors w-full text-xs cursor-pointer border-none">
                                Como llegar
                            </button>
                        </span>
                    </article>

                    <header className="flex flex-col gap-0.5 shrink-0 px-1 m-0">
                        <h3 className="text-lg font-bold text-cabecera m-0">Selecciona un punto</h3>
                        <p className="text-[11px] text-borde-oscuro leading-snug m-0">
                            Toca un punto en el mapa para ver las mareas, el tiempo y mas información.
                        </p>
                    </header>

                    {/* Contenedor del listado (nav) */}
                    <nav className="flex flex-col gap-1.5 flex-1 min-h-0 pb-1 px-1 overflow-hidden m-0">
                        <h4 className="font-bold text-cabecera text-sm shrink-0 m-0">Os meus puntos</h4>
                        
                        <ul className="flex flex-col gap-1.5 m-0 p-0 pr-1 list-none overflow-y-auto flex-1 scrollbar-thin">
                            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                                <li key={num} className="flex items-center gap-2.5 bg-blanco border border-principal rounded p-1.5 shadow-sm cursor-pointer hover:bg-principal/5 transition-colors shrink-0">
                                    <span className="bg-cabecera text-blanco w-6 h-6 rounded-full flex items-center justify-center font-bold text-[11px] shrink-0">
                                        {num}
                                    </span>
                                    <p className="flex flex-col m-0">
                                        <span className="font-bold text-[13px] text-cabecera leading-none mt-0.5">Praia do Terron</span>
                                        <span className="text-[9px] text-borde-oscuro/80">Ría de Arousa</span>
                                    </p>
                                </li>
                            ))}
                        </ul>
                    </nav>
                </section>
            )}
        </>
    );
}

// Asignamos el layout global
MapaPuntos.layout = (page) => <MapaLayout>{page}</MapaLayout>;