import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const iconoNegocio = L.icon({
    iconUrl: '/images/marcadores/marcador-negocio-activo.svg',
    iconSize: [38, 38],
    iconAnchor: [19, 19],
});

/**
 * Centra el mini-mapa cuando cambian las coordenadas al editar.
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
 * Selector de ubicación exacta en mapa para negocios mediante clic o arrastre del marcador.
 */
export default function SelectorUbicacionNegocio({
    lat,
    lng,
    errores = {},
    onChangeCoordenadas,
}) {
    const markerRef = useRef(null);

    const tieneCoordenadas =
        lat !== '' && lng !== '' && lat != null && lng != null && !Number.isNaN(Number(lat)) && !Number.isNaN(Number(lng));

    const coordsActuales = tieneCoordenadas
        ? { lat: Number(lat), lng: Number(lng) }
        : null;

    const centroInicial = coordsActuales
        ? [coordsActuales.lat, coordsActuales.lng]
        : [42.2406, -8.7207];

    return (
        <div className="flex flex-col gap-2">
            <span className="text-xs font-bold text-cabecera">
                Ubicación en el mapa (haz clic o arrastra el marcador) *
            </span>

            <div className="h-72 w-full rounded-lg overflow-hidden border border-borde-oscuro/20 shadow-inner relative z-0">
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
                    <ClickMapaNegocio onSeleccionarCoords={onChangeCoordenadas} />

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
                                        onChangeCoordenadas(pos.lat, pos.lng);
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
                    : 'Haz clic en el mapa para situar tu negocio.'}
            </p>
            {(errores.lat || errores.lng) && (
                <span className="text-xs text-red-600">
                    Debes marcar la ubicación exacta del negocio en el mapa.
                </span>
            )}
        </div>
    );
}
