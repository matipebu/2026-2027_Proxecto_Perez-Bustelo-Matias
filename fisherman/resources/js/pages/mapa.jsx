import React, { useState, useRef } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { Plus, Minus, Store, Maximize, Minimize, MapPin } from 'lucide-react';
import MapaLayout from '@/layouts/mapaLayout';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ajax } from '@/lib/ajax';

// Marcadores creados en public/images/marcadores
const iconFish = L.icon({
    iconUrl: '/images/marcadores/marcador-pesca.svg',
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -18],
});

const iconFishSelected = L.icon({
    iconUrl: '/images/marcadores/marcador-pesca-activo.svg',
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -18],
});

const iconStore = L.icon({
    iconUrl: '/images/marcadores/marcador-negocio.svg',
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -18],
});

const iconStoreSelected = L.icon({
    iconUrl: '/images/marcadores/marcador-negocio-activo.svg',
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -18],
});

const iconNewPoint = L.icon({
    iconUrl: '/images/marcadores/marcador-nuevo.svg',
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -18],
});

// Función que escucha el click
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

export default function MapaPuntos({ puntos = [], zonas = [] }) {

    // Estados para manejar la pantalla completa
    const [pantallaCompleta, setPantallaCompleta] = useState(false);

    // Estados para manejar si se seleccionó un punto
    const [puntoSeleccionado, setPuntoSeleccionado] = useState(null);

    // Estados para la creación de un nuevo punto
    const [creandoPunto, setCreandoPunto] = useState(false);

    // Estados para obtener las coordenadas al hacer click
    const [coordenadasNuevoPunto, setCoordenadasNuevoPunto] = useState(null);

    // Formulario de Inertia para guardar el nuevo punto en la base de datos
    const { data, setData, post, processing, errors, reset } = useForm({
        nombre: '',
        zona_id: '',
        tipo: '',
        notas: '',
        lat: '',
        lng: '',
    });

    // Referencia al mapa
    const mapRef = useRef(null);

    // Botones de zoom
    const acercarZoom = () => mapRef.current?.zoomIn();
    const alejarZoom = () => mapRef.current?.zoomOut();

    // Botón de Pantalla completa
    const alternarPantallaCompleta = () => {
        setPantallaCompleta(!pantallaCompleta);
        setTimeout(() => mapRef.current?.invalidateSize(), 300);
    };

    // Inicializar variables al pulsar botón de crear punto
    const iniciarCreacion = () => {
        setCreandoPunto(true);
        setPuntoSeleccionado(null);
        setCoordenadasNuevoPunto(null);
        reset();
    };

    // Al pulsar cancelar cerrar menú de crear punto
    const cancelarCreacion = () => {
        setCreandoPunto(false);
        setCoordenadasNuevoPunto(null);
        reset();
    };

    // Capturar coordenadas al pulsar sobre el mapa y detectar la zona por defecto con PostGIS
    const getCoordenadas = async (latlng) => {
        setCoordenadasNuevoPunto(latlng);
        setData(prev => ({
            ...prev,
            lat: latlng.lat,
            lng: latlng.lng,
        }));

        const res = await ajax({
            url: `/zonas/detectar?lat=${latlng.lat}&lng=${latlng.lng}`,
        });

        if (res.ok && res.data?.zona) {
            setData(prev => ({
                ...prev,
                zona_id: res.data.zona.id,
            }));
        } else {
            setData(prev => ({
                ...prev,
                zona_id: '',
            }));
        }
    };

    // Enviar nuevo punto al backend
    const guardarPunto = (e) => {
        e.preventDefault();
        post('/puntos', {
            preserveScroll: true,
            onSuccess: () => {
                cancelarCreacion();
            },
        });
    };

    // Puntos reales del usuario mapeados desde la base de datos
    const puntosUsuario = puntos.map(punto => ({
        id: punto.id,
        tipo: 'punto',
        nombre: punto.nombre,
        zona: punto.zona?.nombre || 'Sin zona',
        coords: [punto.coordenadas?.lat ?? punto.coordenadas?.[0], punto.coordenadas?.lng ?? punto.coordenadas?.[1]],
        notas: punto.notas,
        subtipo: punto.tipo,
        temp: 17,
        viento: 'NO 12',
        olas: 0.8,
    }));

    // Datos para mostrar en el mapa (puntos del usuario + tienda de ejemplo)
    const marcadoresData = [
        ...(puntosUsuario.length > 0 ? puntosUsuario : [
            { id: 1, tipo: 'punto', nombre: 'Praia do Terron', zona: 'Ría de Arousa', coords: [42.58, -8.88], temp: 17, viento: 'NO 12', olas: 0.8 },
            { id: 2, tipo: 'punto', nombre: 'Punto de pesca 2', zona: 'Ría de Vigo', coords: [42.55, -8.82], temp: 15, viento: 'S 8', olas: 1.2 },
        ]),
        {
            id: 'negocio-1', tipo: 'negocio', nombre: 'O Rincón do Pescador', coords: [42.565, -8.81],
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
                className={`relative transition-all duration-300 bg-fondo shrink-0 ${pantallaCompleta
                    ? 'fixed inset-0 z-100 w-screen h-screen'
                    : 'w-full h-[40vh] md:h-full md:flex-1'
                    } ${creandoPunto && !coordenadasNuevoPunto ? 'cursor-crosshair' : ''}`}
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

                    <MapClickHandler isCreating={creandoPunto} onMapClick={getCoordenadas} />

                    {creandoPunto && coordenadasNuevoPunto && (
                        <Marker position={coordenadasNuevoPunto} icon={iconNewPoint} />
                    )}

                    {marcadoresData.map(marcador => (
                        <Marker
                            key={marcador.id}
                            position={marcador.coords}
                            // Escucha si el punto seleccionado es igual al de algun marcador este se marca de diferente color.
                            icon={
                                marcador.id === puntoSeleccionado?.id
                                    ? (marcador.tipo === 'negocio' ? iconStoreSelected : iconFishSelected)
                                    : (marcador.tipo === 'negocio' ? iconStore : iconFish)
                            }
                            // Escucha si se hace click, si no se esta creando punto,se selecciona el marcador correctamente
                            eventHandlers={{
                                click: () => {
                                    if (!creandoPunto) setPuntoSeleccionado(marcador);
                                }
                            }}
                        />
                    ))}
                </MapContainer>

                {/* Se muestra boton solo si no esta pulsado */}
                {!creandoPunto && (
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
                        onClick={alternarPantallaCompleta}
                        className="p-1.5 bg-blanco hover:bg-fondo text-cabecera shadow-md rounded border border-borde-oscuro/10 transition-colors cursor-pointer"
                        title={pantallaCompleta ? "Salir de pantalla completa" : "Ver en pantalla completa"}
                    >
                        {pantallaCompleta ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
                    </button>

                    <div className="flex flex-col shadow-md rounded bg-blanco overflow-hidden p-0 m-0 border border-borde-oscuro/10">
                        <button onClick={acercarZoom} className="p-1.5 hover:bg-fondo border-b border-borde-oscuro/10 text-cabecera transition-colors cursor-pointer bg-transparent">
                            <Plus className="w-4 h-4" />
                        </button>
                        <button onClick={alejarZoom} className="p-1.5 hover:bg-fondo text-cabecera transition-colors cursor-pointer bg-transparent border-none">
                            <Minus className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </section>

            {/* --- SECTION 2: EL LISTADO LATERAL --- */}
            {!pantallaCompleta && (
                <section className="w-full md:w-100 h-full bg-fondo p-3 flex flex-col gap-3 border-t md:border-t-0 md:border-l border-borde-oscuro/20 shadow-inner overflow-hidden shrink-0 relative z-20">

                    {creandoPunto ? (
                        /* VISTA: CREAR NUEVO PUNTO */
                        <article className="flex flex-col p-3 h-full bg-blanco rounded-md overflow-y-auto scrollbar-thin relative border border-borde-oscuro/10 shadow-sm">
                            <h2 className="text-2xl font-bold text-cabecera m-0">Nuevo Punto</h2>
                            <p className={`text-xs m-0 ${coordenadasNuevoPunto ? 'text-borde-oscuro' : 'text-alerta-borde font-bold'}`}>
                                {/* Si tenemos cordenadas seleccionadas las muestra, si no las pide arriba se cambia el color segun si estan seleccionadas o no */}
                                {coordenadasNuevoPunto
                                    ? `Posición escogida - ${coordenadasNuevoPunto.lat.toFixed(4)}º N, ${coordenadasNuevoPunto.lng.toFixed(4)}º W`
                                    : 'Haz clic en el mapa para posicionar el punto'}
                            </p>

                            <form onSubmit={guardarPunto} className="flex flex-col gap-4 mt-4 flex-1 m-0 pt-0">
                                <fieldset className="flex flex-col gap-4 m-0 p-0 border-none min-w-0">
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-xs font-bold text-cabecera">Nombre del punto</label>
                                        <input
                                            type="text"
                                            value={data.nombre}
                                            onChange={e => setData('nombre', e.target.value)}
                                            placeholder="Illa de Arousa"
                                            className="bg-fondo border border-borde-oscuro/20 rounded py-2 px-3 text-sm text-borde-oscuro focus:outline-none focus:border-principal"
                                            required
                                        />
                                        {errors.nombre && <span className="text-xs text-red-500">{errors.nombre}</span>}
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-xs font-bold text-cabecera">Zona</label>
                                        <select
                                            value={data.zona_id}
                                            onChange={e => setData('zona_id', e.target.value)}
                                            className="bg-fondo border border-borde-oscuro/20 rounded py-2 px-3 text-sm text-borde-oscuro focus:outline-none focus:border-principal cursor-pointer"
                                        >
                                            <option value="">Selecciona zona...</option>
                                            {zonas.map(zona => (
                                                <option key={zona.id} value={zona.id}>{zona.nombre}</option>
                                            ))}
                                        </select>
                                        {errors.zona_id && <span className="text-xs text-red-500">{errors.zona_id}</span>}
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-xs font-bold text-cabecera">Notas</label>
                                        <textarea
                                            value={data.notas}
                                            onChange={e => setData('notas', e.target.value)}
                                            placeholder="Tipo de fondo, cebos, especies..."
                                            rows="3"
                                            className="bg-fondo border border-borde-oscuro/20 rounded py-2 px-3 text-sm text-borde-oscuro focus:outline-none focus:border-principal resize-none"
                                        ></textarea>
                                        {errors.notas && <span className="text-xs text-red-500">{errors.notas}</span>}
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-xs font-bold text-cabecera">Tipo</label>
                                        <select
                                            value={data.tipo}
                                            onChange={e => setData('tipo', e.target.value)}
                                            className="bg-fondo border border-borde-oscuro/20 rounded py-2 px-3 text-sm text-borde-oscuro focus:outline-none focus:border-principal cursor-pointer"
                                        >
                                            <option value="">Selecciona tipo...</option>
                                            <option value="playa">Playa</option>
                                            <option value="roca">Roca</option>
                                            <option value="puerto">Puerto</option>
                                            <option value="embarcacion">Embarcación</option>
                                        </select>
                                        {errors.tipo && <span className="text-xs text-red-500">{errors.tipo}</span>}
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
                                        disabled={!coordenadasNuevoPunto || processing}
                                        className="flex-1 bg-cabecera hover:bg-principal text-blanco disabled:opacity-50 disabled:cursor-not-allowed font-medium py-2.5 rounded text-sm transition-colors border-none shadow-sm cursor-pointer"
                                    >
                                        {processing ? 'Gardando...' : 'Gardar punto'}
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
                                    href={`/capturas/crear?punto=${puntoSeleccionado.id}`}
                                    className="w-full bg-cabecera hover:bg-principal text-blanco font-medium py-3 rounded text-sm transition-colors text-center shadow-sm"
                                >
                                    Añadir Captura
                                </Link>
                                <Link
                                    href={`/capturas?punto=${puntoSeleccionado.id}`}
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