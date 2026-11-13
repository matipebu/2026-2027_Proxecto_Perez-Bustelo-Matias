import React, { useState, useRef } from 'react';
import { Head, Link } from '@inertiajs/react';
import { Plus, Minus, Store, Maximize, Minimize, MapPin } from 'lucide-react';
import MapaLayout from '@/layouts/mapaLayout';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Función para crear iconos adaptables
const createCustomIcon = (svgString, bgColorClass = 'bg-cabecera') => {
    return new L.DivIcon({
        className: 'bg-transparent border-0',
        html: `<button class="p-1.5 ${bgColorClass} text-blanco rounded-full shadow-lg hover:scale-110 transition-all cursor-pointer flex items-center justify-center border-none">
                 ${svgString}
               </button>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
        popupAnchor: [0, -16]
    });
};

const svgFish = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6Z"/><path d="M18 12v.01"/><path d="M11.52 17c-2.08 2.5-4.48 4-6.52 4-2.54 0-4-1.92-4-4.5 0-2.58 1.46-4.5 4-4.5.68 0 1.34.1 2 .28"/><path d="M11.52 7c-2.08-2.5-4.48-4-6.52-4-2.54 0-4 1.92-4 4.5 0 2.58 1.46 4.5 4 4.5.68 0 1.34-.1 2-.28"/></svg>`;
const svgStore = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/><path d="M22 7v3a2 2 0 0 1-2 2v0a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12v0a2 2 0 0 1-2-2V7"/></svg>`;
const svgNewPoint = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`;

const iconFish = createCustomIcon(svgFish, 'bg-cabecera');
const iconFishSelected = createCustomIcon(svgFish, 'bg-[#db5c3c]');
const iconStore = createCustomIcon(svgStore, 'bg-cabecera');
const iconStoreSelected = createCustomIcon(svgStore, 'bg-[#db5c3c]');
const iconNewPoint = createCustomIcon(svgNewPoint, 'bg-principal');

function MapClickHandler({ isCreating, onMapClick }) {
    useMapEvents({
        click(e) {
            if (isCreating) {
                onMapClick(e.latlng);
            }
        },
    });
    return null;
}

export default function MapaPuntos() {

    //Estados para manejar la pantalla completa
    const [isFullScreen, setIsFullScreen] = useState(false);

    //Estados para manejar si se selecciono un punto
    const [puntoSeleccionado, setPuntoSeleccionado] = useState(null);

    // Estados para la creación de un nuevo punto
    const [isCreating, setIsCreating] = useState(false);

    //Estados para obtener las cordenadas al hacer click
    const [newPointCoords, setNewPointCoords] = useState(null);

    //Referencia al mapa
    const mapRef = useRef(null);

    //Botones de zoom
    const handleZoomIn = () => mapRef.current?.zoomIn();
    const handleZoomOut = () => mapRef.current?.zoomOut();

    //Boton de Pantalla completa
    const toggleFullScreen = () => {
        setIsFullScreen(!isFullScreen);
        setTimeout(() => mapRef.current?.invalidateSize(), 300);
    };

    //Incializar variables al pulsar boton de crear punto
    const iniciarCreacion = () => {
        setIsCreating(true);
        setPuntoSeleccionado(null);
        setNewPointCoords(null);
    };

    //Al pulsar cancelar cerrar menu de crear punto
    const cancelarCreacion = () => {
        setIsCreating(false);
        setNewPointCoords(null);
    };

    // Datos simulados
    const marcadoresData = [
        { id: 1, tipo: 'punto', nombre: 'Praia do Terron', zona: 'Ría de Arousa', coords: [42.58, -8.88], temp: 17, viento: 'NO 12', olas: 0.8 },
        { id: 2, tipo: 'punto', nombre: 'Punto de pesca 2', zona: 'Ría de Vigo', coords: [42.55, -8.82], temp: 15, viento: 'S 8', olas: 1.2 },
        {
            id: 3, tipo: 'negocio', nombre: 'O Rincón do Pescador', coords: [42.565, -8.81],
            direccion: 'Calle Mayor bajo A - Vilanova de Arousa', telefono: '986 00 00 01',
            descripcion: 'Venda e aluguer de material para a pesca e mais cousas ...',
            etiquetas: ['Cañas y Carretes', 'Cebo', 'Embarcaciones'],
            imagen: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?q=80&w=400&auto=format&fit=crop'
        },
    ];

    return (
        <>
            <Head title="Mapa" />

            {/* --- SECTION 1: EL MAPA --- */}
            <section
                className={`relative transition-all duration-300 bg-fondo shrink-0 ${isFullScreen
                    ? 'fixed inset-0 z-100 w-screen h-screen'
                    : 'w-full h-[40vh] md:h-full md:flex-1'
                    } ${isCreating && !newPointCoords ? 'cursor-crosshair' : ''}`}
            >
                <MapContainer
                    center={[42.56, -8.82]}
                    zoom={12}
                    zoomControl={false}
                    ref={mapRef}
                    className="absolute inset-0 w-full h-full z-0"
                >
                    <TileLayer
                        attribution='&copy; OpenStreetMap'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    <MapClickHandler isCreating={isCreating} onMapClick={setNewPointCoords} />

                    {isCreating && newPointCoords && (
                        <Marker position={newPointCoords} icon={iconNewPoint} />
                    )}

                    {marcadoresData.map(marcador => (
                        <Marker
                            key={marcador.id}
                            position={marcador.coords}
                            icon={
                                marcador.id === puntoSeleccionado?.id
                                    ? (marcador.tipo === 'negocio' ? iconStoreSelected : iconFishSelected)
                                    : (marcador.tipo === 'negocio' ? iconStore : iconFish)
                            }
                            eventHandlers={{
                                click: () => {
                                    if (!isCreating) setPuntoSeleccionado(marcador);
                                }
                            }}
                        />
                    ))}
                </MapContainer>

                {/* Se muestra boton solo si no esta pulsado */}
                {!isCreating && (
                    <button
                        onClick={iniciarCreacion}
                        className="absolute top-4 left-4 z-10 bg-principal hover:bg-cabecera text-blanco font-medium px-3 py-1.5 text-sm rounded shadow-md flex items-center gap-1.5 transition-colors cursor-pointer border-none"
                    >
                        + Novo punto
                    </button>
                )}

                {/* Controles para manejar mapa */}
                <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
                    <button
                        onClick={toggleFullScreen}
                        className="p-1.5 bg-blanco hover:bg-fondo text-cabecera shadow-md rounded border border-borde-oscuro/10 transition-colors cursor-pointer"
                        title={isFullScreen ? "Salir de pantalla completa" : "Ver en pantalla completa"}
                    >
                        {isFullScreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
                    </button>

                    <div className="flex flex-col shadow-md rounded bg-blanco overflow-hidden p-0 m-0 border border-borde-oscuro/10">
                        <button onClick={handleZoomIn} className="p-1.5 hover:bg-fondo border-b border-borde-oscuro/10 text-cabecera transition-colors cursor-pointer bg-transparent">
                            <Plus className="w-4 h-4" />
                        </button>
                        <button onClick={handleZoomOut} className="p-1.5 hover:bg-fondo text-cabecera transition-colors cursor-pointer bg-transparent border-none">
                            <Minus className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </section>

            {/* --- SECTION 2: EL LISTADO LATERAL --- */}
            {!isFullScreen && (
                <section className="w-full md:w-100 h-full bg-fondo p-3 flex flex-col gap-3 border-t md:border-t-0 md:border-l border-borde-oscuro/20 shadow-inner overflow-hidden shrink-0 relative z-20">

                    {isCreating ? (
                        /* VISTA: CREAR NUEVO PUNTO */
                        <article className="flex flex-col p-3 h-full bg-blanco rounded-md overflow-y-auto scrollbar-thin relative border border-borde-oscuro/10 shadow-sm">
                            <h2 className="text-2xl font-bold text-cabecera m-0">Nuevo Punto</h2>
                            <p className={`text-xs m-0 ${newPointCoords ? 'text-borde-oscuro' : 'text-alerta-borde font-bold'}`}>
                                {/* Si tenemos cordenadas seleccionadas las muestra, si no las pide arriba se cambia el color segun si estan seleccionadas o no */}
                                {newPointCoords
                                    ? `Posición escogida - ${newPointCoords.lat.toFixed(4)}º N, ${newPointCoords.lng.toFixed(4)}º W`
                                    : 'Haz clic en el mapa para posicionar el punto'}
                            </p>

                            <form className="flex flex-col gap-4 mt-4 flex-1 m-0  pt-0">
                                <fieldset className="flex flex-col gap-4 m-0 p-0 border-none min-w-0">
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-xs font-bold text-cabecera">Nombre del punto</label>
                                        <input type="text" placeholder="Ej: Illa de Arousa" className="bg-fondo border border-borde-oscuro/20 rounded py-2 px-3 text-sm text-borde-oscuro focus:outline-none focus:border-principal" />
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-xs font-bold text-cabecera">Zona</label>
                                        <select className="bg-fondo border border-borde-oscuro/20 rounded py-2 px-3 text-sm text-borde-oscuro focus:outline-none focus:border-principal">
                                            <option value="">Selecciona zona...</option>
                                            <option value="arousa">Ría de Arousa</option>
                                            <option value="vigo">Ría de Vigo</option>
                                        </select>
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-xs font-bold text-cabecera">Notas</label>
                                        <textarea placeholder="Tipo de fondo, cebos, especies..." rows="3" className="bg-fondo border border-borde-oscuro/20 rounded py-2 px-3 text-sm text-borde-oscuro focus:outline-none focus:border-principal resize-none"></textarea>
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-xs font-bold text-cabecera">Tipo</label>
                                        <input type="text" placeholder="Ej: Playa, espigón, roca..." className="bg-fondo border border-borde-oscuro/20 rounded py-2 px-3 text-sm text-borde-oscuro focus:outline-none focus:border-principal" />
                                    </div>
                                </fieldset>

                                <div className="flex gap-3 mt-auto pt-4 m-0 p-0">
                                    <button
                                        type="button"
                                        onClick={cancelarCreacion}
                                        className="flex-1 bg-transparent border border-cabecera text-cabecera hover:bg-cabecera/5 font-medium py-2.5 rounded text-sm transition-colors cursor-pointer"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={!newPointCoords}
                                        className="flex-1 bg-cabecera hover:bg-principal text-blanco disabled:opacity-50 disabled:cursor-not-allowed font-medium py-2.5 rounded text-sm transition-colors border-none shadow-sm cursor-pointer"
                                    >
                                        Gardar punto
                                    </button>
                                </div>
                            </form>
                        </article>

                    ) : puntoSeleccionado?.tipo === 'negocio' ? (
                        /* VISTA: NEGOCIO (TIENDA) SELECCIONADO */
                        <article className="flex flex-col justify-between  p-5 h-full bg-[#faebe8] border-2 border-punto-seleccionado rounded-md overflow-hidden relative">
                            <button
                                onClick={() => setPuntoSeleccionado(null)}
                                className="absolute top-2 right-2 bg-blanco/70 hover:bg-blanco rounded-full w-6 h-6 flex items-center justify-center cursor-pointer border-none z-10 text-cabecera"
                            >
                                ✕
                            </button>

                            <figure className="w-full h-36 m-0  bg-borde-oscuro/10">
                                <img src={puntoSeleccionado.imagen} alt={puntoSeleccionado.nombre} className="w-full h-full object-cover rounded-sm" />
                            </figure>
                            <h2 className="text-xl md:text-2xl font-bold text-cabecera text-center m-0 mt-3 px-2">
                                {puntoSeleccionado.nombre}
                            </h2>

                            <ul className="flex flex-wrap gap-2 justify-center m-0 p-0 list-none">
                                {puntoSeleccionado.etiquetas.map(etiqueta => (
                                    <li key={etiqueta} className="bg-[#A5D8E8] border border-cabecera text-cabecera px-3 py-1 rounded-md text-[11px] font-medium">
                                        {etiqueta}
                                    </li>
                                ))}
                            </ul>

                            <p className="text-sm text-borde-oscuro m-0 leading-tight">
                                {puntoSeleccionado.descripcion}
                            </p>

                            <div className="flex flex-col gap-1">
                                <p className="text-footer text-borde-oscuro/70">Dirección</p>
                                <p className="text-normal font-bold text-cabecera leading-tight">
                                    {puntoSeleccionado.direccion}
                                </p>
                                <a href="#" className="text-footer text-principal hover:underline mt-0.5">Ver en mapas</a>
                            </div>

                            <div className="flex flex-col gap-0.5">
                                <p className="text-footer text-borde-oscuro/70">Teléfono</p>
                                <p className="text-normal font-bold text-cabecera">
                                    {puntoSeleccionado.telefono}
                                </p>
                            </div>

                            <div className="flex flex-col gap-2 mt-2">
                                <button className="w-full bg-cabecera hover:bg-principal text-blanco font-medium py-2.5 rounded-sm text-sm transition-colors cursor-pointer border-none shadow-sm">
                                    Como llegar
                                </button>
                                <button className="w-full bg-blanco border border-cabecera text-cabecera hover:bg-fondo font-medium py-2.5 rounded-sm text-sm transition-colors cursor-pointer">
                                    Visitar Web
                                </button>
                            </div>
                        </article>

                    ) : puntoSeleccionado?.tipo === 'punto' ? (
                        /* VISTA: PUNTO DE PESCA SELECCIONADO */
                        <article className="flex flex-col gap-6 h-full p-1 overflow-y-auto scrollbar-thin">
                            <button
                                onClick={() => setPuntoSeleccionado(null)}
                                className="absolute -top-1 right-0 text-borde-oscuro hover:text-cabecera bg-transparent border-none cursor-pointer p-1"
                            >
                                ✕
                            </button>
                            <h2 className="text-2xl font-bold text-cabecera m-0 pr-6">
                                {puntoSeleccionado.nombre}
                            </h2>
                            <p className="text-xs text-borde-oscuro m-0">
                                {puntoSeleccionado.zona} - 42º 33' 31.7'' N, 8º 50' 03.9'' W
                            </p>
                            <ul>
                                <li className="flex flex-col gap-3 m-0 p-0">
                                    <h3 className="text-base font-bold text-cabecera m-0">Mareas</h3>
                                    <ul className="flex flex-col gap-2 m-0 p-0 list-none">
                                        <li className="flex justify-between items-center text-[13px] text-borde-oscuro border-b border-borde-oscuro/10 pb-1">
                                            <span>Preamar</span> <span className="font-medium">07:42 - 3,6m</span>
                                        </li>
                                        <li className="flex justify-between items-center text-[13px] text-borde-oscuro border-b border-borde-oscuro/10 pb-1">
                                            <span>Baixamar</span> <span className="font-medium">13:58 - 0,6m</span>
                                        </li>
                                        <li className="flex justify-between items-center text-[13px] text-borde-oscuro border-b border-borde-oscuro/10 pb-1">
                                            <span>Preamar</span> <span className="font-medium">20:05 - 3,4m</span>
                                        </li>
                                    </ul>
                                    <ul className="flex flex-col gap-3 m-0 p-0">
                                        <h3 className="text-base font-bold text-cabecera m-0">Tempo</h3>
                                        <div className="flex gap-2 w-full">
                                            <p className="flex-1 bg-[#f5e6e1] rounded p-2 flex flex-col items-center justify-center">
                                                <span className="text-lg font-bold text-cabecera leading-none">{puntoSeleccionado.temp} ºC</span>
                                                <span className="text-[10px] text-borde-oscuro uppercase mt-1">Temperatura</span>
                                            </p>
                                            <p className="flex-1 bg-[#f5e6e1] rounded p-2 flex flex-col items-center justify-center">
                                                <span className="text-lg font-bold text-cabecera leading-none">{puntoSeleccionado.viento}</span>
                                                <span className="text-[10px] text-borde-oscuro uppercase mt-1 text-center">Viento km/h</span>
                                            </p>
                                            <p className="flex-1 bg-[#f5e6e1] rounded p-2 flex flex-col items-center justify-center">
                                                <span className="text-lg font-bold text-cabecera leading-none">{puntoSeleccionado.olas}</span>
                                                <span className="text-[10px] text-borde-oscuro uppercase mt-1">Olas</span>
                                            </p>
                                        </div>
                                    </ul>
                                </li>
                            </ul>


                            <div className="flex flex-col gap-3 mt-auto m-0 p-0 pt-4">
                                <Link
                                    href={`/capturas/create?punto=${puntoSeleccionado.id}`}
                                    className="w-full bg-cabecera hover:bg-principal text-blanco font-medium py-3 rounded text-sm transition-colors text-center shadow-sm"
                                >
                                    Añadir Captura
                                </Link>
                                <Link
                                    href={`/puntos/${puntoSeleccionado.id}/capturas`}
                                    className="w-full bg-transparent border-2 border-cabecera text-cabecera hover:bg-cabecera/5 font-medium py-2.5 rounded text-sm transition-colors text-center"
                                >
                                    Ver capturas
                                </Link>
                            </div>
                        </article>

                    ) : (
                        /* VISTA: POR DEFECTO (Listado de Puntos) */
                        <>
                            <div
                                onClick={() => setPuntoSeleccionado(marcadoresData.find(m => m.tipo === 'negocio'))}
                                className="border-2 border-punto-seleccionado rounded-md p-2.5 bg-blanco shadow-sm flex flex-col gap-2 shrink-0 cursor-pointer hover:bg-fondo/50 transition-colors"
                            >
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
                            </div>

                            <div className="flex flex-col gap-0.5 shrink-0 px-1 m-0 mt-1">
                                <h3 className="text-lg font-bold text-cabecera m-0">Selecciona un punto</h3>
                                <p className="text-[11px] text-borde-oscuro leading-snug m-0">
                                    Toca un punto en el mapa para ver las mareas, el tiempo y mas información.
                                </p>
                            

                                <h4 className="font-bold text-cabecera text-sm shrink-0 m-0">Mis puntos</h4>

                                <ul className="flex flex-col gap-1.5 m-0 p-0 pr-1 list-none overflow-y-auto flex-1 scrollbar-thin">
                                    {marcadoresData.filter(m => m.tipo === 'punto').map((punto, index) => (
                                        <li
                                            key={punto.id}
                                            onClick={() => setPuntoSeleccionado(punto)}
                                            className="flex items-center gap-2.5 bg-blanco border border-principal rounded p-1.5 shadow-sm cursor-pointer hover:bg-principal/10 transition-colors shrink-0"
                                        >
                                            <p className="bg-cabecera text-blanco w-6 h-6 rounded-full flex items-center justify-center font-bold text-[11px] shrink-0">
                                                {index + 1}
                                            </p>
                                            <p className="flex flex-col m-0">
                                                <span className="font-bold text-[13px] text-cabecera leading-none mt-0.5">{punto.nombre}</span>
                                                <span className="text-[9px] text-borde-oscuro/80">{punto.zona}</span>
                                            </p>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </>
                    )}
                </section>
            )}
        </>
    );
}

MapaPuntos.layout = (page) => <MapaLayout>{page}</MapaLayout>;