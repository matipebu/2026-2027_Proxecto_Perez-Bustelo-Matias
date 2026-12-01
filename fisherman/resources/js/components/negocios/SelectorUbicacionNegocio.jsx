import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Loader2, LocateFixed } from 'lucide-react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ajax } from '@/lib/ajax';

const iconoNegocio = L.icon({
    iconUrl: '/images/marcadores/marcador-negocio-activo.svg',
    iconSize: [38, 38],
    iconAnchor: [19, 19],
});

/**
 * Centra el mini-mapa cuando cambian las coordenadas desde el buscador o al editar.
 */
function CentrarMiniMapa({ coords }) {
    const map = useMap();

    useEffect(() => {
        if (coords) {
            map.flyTo([coords.lat, coords.lng], 16, { duration: 0.7 });
        }
    }, [coords?.lat, coords?.lng]);

    return null;
}

/**
 * Permite situar el marcador haciendo clic directamente en el mapa.
 */
function ClickMapaNegocio({ onSeleccionarCoords }) {
    useMapEvents({
        click(e) {
            onSeleccionarCoords(e.latlng.lat, e.latlng.lng);
        },
    });
    return null;
}

/**
 * Selector inteligente de dirección + ubicación exacta en mapa para negocios.
 * Combina búsqueda de direcciones reales (Nominatim) con marcador clicable/arrastrable.
 */
export default function SelectorUbicacionNegocio({
    direccion,
    lat,
    lng,
    errores = {},
    onChangeDireccion,
    onChangeCoordenadas,
}) {
    const [busqueda, setBusqueda] = useState('');
    const [resultados, setResultados] = useState([]);
    const [buscando, setBuscando] = useState(false);
    const [detectandoInversa, setDetectandoInversa] = useState(false);
    const [sinResultados, setSinResultados] = useState(false);
    const markerRef = useRef(null);

    const tieneCoordenadas =
        lat !== '' && lng !== '' && lat != null && lng != null && !Number.isNaN(Number(lat)) && !Number.isNaN(Number(lng));

    const coordsActuales = tieneCoordenadas
        ? { lat: Number(lat), lng: Number(lng) }
        : null;

    const centroInicial = coordsActuales
        ? [coordsActuales.lat, coordsActuales.lng]
        : [42.2406, -8.7207];

    const buscarEnMapa = async () => {
        const consulta = busqueda.trim();
        if (consulta.length < 3) return;

        setBuscando(true);
        setSinResultados(false);
        const res = await ajax({
            url: `/negocios/geocodificar?q=${encodeURIComponent(consulta)}`,
        });
        setBuscando(false);

        if (res.ok && Array.isArray(res.data?.resultados)) {
            setResultados(res.data.resultados);
            setSinResultados(res.data.resultados.length === 0);
        } else {
            setResultados([]);
            setSinResultados(true);
        }
    };

    const seleccionarResultado = (item) => {
        onChangeDireccion(item.direccion);
        onChangeCoordenadas(item.lat, item.lng);
        setResultados([]);
        setSinResultados(false);
    };

    const detectarDireccionDesdePin = async (latObjetivo = coordsActuales?.lat, lngObjetivo = coordsActuales?.lng, forzar = true) => {
        if (latObjetivo == null || lngObjetivo == null) return;

        setDetectandoInversa(true);
        const res = await ajax({
            url: `/negocios/geocodificar-inverso?lat=${latObjetivo}&lng=${lngObjetivo}`,
        });
        setDetectandoInversa(false);

        if (res.ok && res.data?.direccion && (forzar || !direccion.trim())) {
            onChangeDireccion(res.data.direccion);
        }
    };

    const manejarMovimientoPin = (nuevaLat, nuevaLng) => {
        onChangeCoordenadas(nuevaLat, nuevaLng);
        if (!direccion.trim()) {
            detectarDireccionDesdePin(nuevaLat, nuevaLng, false);
        }
    };

    return (
        <div className="flex flex-col gap-3">
            {/* 1. Buscador automático de dirección */}
            <div className="flex flex-col gap-1.5 relative">
                <label className="text-xs font-bold text-cabecera">
                    1. Buscar ubicación en el mapa
                </label>
                <div className="flex gap-2">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-borde-oscuro/50" />
                        <input
                            type="text"
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    buscarEnMapa();
                                }
                            }}
                            placeholder="Ej: Rúa do Mar, 12, Vigo"
                            className="w-full bg-fondo border border-borde-oscuro/20 rounded py-2 pl-9 pr-3 text-sm text-borde-oscuro focus:outline-none focus:border-principal"
                        />
                    </div>
                    <button
                        type="button"
                        disabled={buscando || busqueda.trim().length < 3}
                        onClick={buscarEnMapa}
                        className="px-3.5 py-2 rounded bg-principal hover:bg-cabecera text-blanco text-xs font-bold transition-colors disabled:opacity-50 cursor-pointer shrink-0 flex items-center gap-1.5"
                    >
                        {buscando && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                        Buscar
                    </button>
                </div>

                {resultados.length > 0 && (
                    <ul className="m-0 p-1 list-none rounded-lg border border-borde-oscuro/20 bg-blanco shadow-md flex flex-col gap-1 max-h-44 overflow-y-auto z-20">
                        {resultados.map((item, idx) => (
                            <li key={`${item.lat}-${item.lng}-${idx}`}>
                                <button
                                    type="button"
                                    onClick={() => seleccionarResultado(item)}
                                    className="w-full text-left px-3 py-2 rounded hover:bg-fondo text-xs transition-colors flex items-start gap-2 cursor-pointer"
                                >
                                    <MapPin className="w-3.5 h-3.5 text-punto-seleccionado shrink-0 mt-0.5" />
                                    <span className="flex flex-col">
                                        <strong className="text-cabecera">{item.direccion}</strong>
                                        <span className="text-[11px] text-borde-oscuro/65 line-clamp-1">
                                            {item.nombre_largo}
                                        </span>
                                    </span>
                                </button>
                            </li>
                        ))}
                    </ul>
                )}

                {sinResultados && (
                    <p className="m-0 text-xs text-amber-700">
                        No encontramos esa dirección exacta. Prueba con la calle y ciudad o haz clic directamente en el mapa.
                    </p>
                )}
            </div>

            {/* 2. Mapa interactivo clicable y con pin arrastrable */}
            <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-xs font-bold text-cabecera">
                        2. Ajusta el marcador en la puerta exacta (clic o arrastra)
                    </span>
                    {coordsActuales && (
                        <button
                            type="button"
                            disabled={detectandoInversa}
                            onClick={() => detectarDireccionDesdePin(coordsActuales.lat, coordsActuales.lng, true)}
                            className="text-[11px] font-bold text-principal hover:underline inline-flex items-center gap-1 cursor-pointer bg-transparent border-none p-0"
                        >
                            <LocateFixed className="w-3.5 h-3.5" />
                            {detectandoInversa ? 'Detectando...' : 'Rellenar dirección del pin'}
                        </button>
                    )}
                </div>

                <div className="h-64 w-full rounded-lg overflow-hidden border border-borde-oscuro/20 shadow-inner relative z-0">
                    <MapContainer
                        center={centroInicial}
                        zoom={coordsActuales ? 16 : 12}
                        className="h-full w-full"
                    >
                        <TileLayer
                            attribution="&copy; OpenStreetMap"
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />
                        <CentrarMiniMapa coords={coordsActuales} />
                        <ClickMapaNegocio onSeleccionarCoords={manejarMovimientoPin} />

                        {coordsActuales && (
                            <Marker
                                draggable
                                position={[coordsActuales.lat, coordsActuales.lng]}
                                icon={iconoNegocio}
                                ref={markerRef}
                                eventHandlers={{
                                    dragend() {
                                        const marker = markerRef.current;
                                        if (marker) {
                                            const pos = marker.getLatLng();
                                            manejarMovimientoPin(pos.lat, pos.lng);
                                        }
                                    },
                                }}
                            />
                        )}
                    </MapContainer>
                </div>

                <p className={`m-0 text-xs ${coordsActuales ? 'text-borde-oscuro/75' : 'text-alerta-borde font-bold'}`}>
                    {coordsActuales
                        ? `Coordenadas fijadas: ${coordsActuales.lat.toFixed(5)}º N, ${coordsActuales.lng.toFixed(5)}º W`
                        : 'Haz clic en el mapa o usa el buscador superior para situar tu negocio.'}
                </p>
                {(errores.lat || errores.lng) && (
                    <span className="text-xs text-red-600">
                        Debes marcar la ubicación exacta del negocio en el mapa.
                    </span>
                )}
            </div>

            {/* 3. Campo de dirección pública editable */}
            <div className="flex flex-col gap-1.5">
                <label htmlFor="direccion" className="text-xs font-bold text-cabecera">
                    3. Dirección visible para los pescadores *
                </label>
                <input
                    id="direccion"
                    type="text"
                    value={direccion}
                    onChange={(e) => onChangeDireccion(e.target.value)}
                    placeholder="Ej: Rúa do Mar, 12 · Vigo"
                    className="bg-fondo border border-borde-oscuro/20 rounded py-2 px-3 text-sm text-borde-oscuro focus:outline-none focus:border-principal"
                    required
                />
                <span className="text-[11px] text-borde-oscuro/65">
                    Puedes ajustar el texto (p. ej. añadir número de local o referencia) sin mover las coordenadas del mapa.
                </span>
                {errores.direccion && (
                    <span className="text-xs text-red-600">{errores.direccion}</span>
                )}
            </div>
        </div>
    );
}
