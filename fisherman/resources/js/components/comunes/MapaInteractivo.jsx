import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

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

export default function MapaInteractivo({
    mapRef,
    marcadoresData,
    puntoSeleccionado,
    setPuntoSeleccionado,
    isCreating,
    newPointCoords,
    setNewPointCoords
}) {
    return (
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
    );
}