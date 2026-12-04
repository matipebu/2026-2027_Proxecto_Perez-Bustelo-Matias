import React from 'react';
import { Link } from '@inertiajs/react';
import { Plus, Minus, Maximize, Minimize } from 'lucide-react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Marcadores creados en public/images/marcadores
const crearIcono = (archivo) =>
    L.icon({
        iconUrl: `/images/marcadores/${archivo}`,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
        popupAnchor: [0, -18],
    });

const ICONOS = {
    pesca: crearIcono('marcador-pesca.svg'),
    pescaActivo: crearIcono('marcador-pesca-activo.svg'),
    negocio: crearIcono('marcador-negocio.svg'),
    negocioActivo: crearIcono('marcador-negocio-activo.svg'),
    nuevo: crearIcono('marcador-nuevo.svg'),
};

const obtenerIconoMarcador = (marcador, seleccionado) => {
    if (marcador.tipo === 'negocio') {
        return seleccionado ? ICONOS.negocioActivo : ICONOS.negocio;
    }

    return seleccionado ? ICONOS.pescaActivo : ICONOS.pesca;
};

// Escucha los clics en el mapa cuando se está creando o editando un punto
function MapClickHandler({ activo, onMapClick }) {
    useMapEvents({
        click(e) {
            if (activo) {
                onMapClick(e.latlng);
            }
        },
    });
    return null;
}

export default function VistaMapa({
    mapRef,
    puntos,
    puntoSeleccionado,
    editandoPunto,
    creandoPunto,
    coordenadasNuevoPunto,
    pantallaCompleta,
    puedeCrearPunto = false,
    limiteAlcanzado = false,
    onAlternarPantallaCompleta,
    onAcercarZoom,
    onAlejarZoom,
    onIniciarCreacion,
    onSeleccionarPunto,
    onMapClick,
}) {
    const enModoEdicion = creandoPunto || Boolean(editandoPunto);

    return (
        <section
            className={`relative shrink-0 bg-fondo transition-all duration-300 ${
                pantallaCompleta
                    ? 'fixed inset-0 z-100 h-screen w-screen'
                    : 'h-[40vh] w-full md:h-full md:flex-1'
            } ${enModoEdicion && !coordenadasNuevoPunto ? 'cursor-crosshair' : ''}`}
        >
            <MapContainer
                center={[42.56, -8.82]}
                zoom={12}
                zoomControl={false}
                ref={mapRef}
                className="absolute inset-0 z-0 h-full w-full"
            >
                <TileLayer
                    attribution="&copy; OpenStreetMap"
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <MapClickHandler
                    activo={enModoEdicion}
                    onMapClick={onMapClick}
                />

                {/* Marcador en movimiento/creación */}
                {enModoEdicion && coordenadasNuevoPunto && (
                    <Marker
                        position={coordenadasNuevoPunto}
                        icon={ICONOS.nuevo}
                    />
                )}

                {/* Marcadores de los puntos del usuario y anuncios activos (ocultamos el que se está editando) */}
                {puntos
                    .filter(
                        (m) =>
                            !editandoPunto ||
                            m.marcadorKey !== editandoPunto.marcadorKey,
                    )
                    .map((marcador) => (
                        <Marker
                            key={marcador.marcadorKey || marcador.id}
                            position={marcador.coords}
                            icon={obtenerIconoMarcador(
                                marcador,
                                (marcador.marcadorKey || marcador.id) ===
                                    (puntoSeleccionado?.marcadorKey ||
                                        puntoSeleccionado?.id),
                            )}
                            eventHandlers={{
                                click: () => {
                                    if (!enModoEdicion) {
                                        onSeleccionarPunto(marcador);
                                    }
                                },
                            }}
                        />
                    ))}
            </MapContainer>

            {/* Se muestra botón solo para pescadores y si no se está creando ni editando */}
            {puedeCrearPunto &&
                !enModoEdicion &&
                (limiteAlcanzado ? (
                    <Link
                        href="/suscripcion"
                        className="absolute top-4 left-4 z-10 flex items-center gap-1.5 rounded bg-amber-600 px-3 py-1.5 text-sm font-medium text-blanco shadow-md transition-colors hover:bg-amber-700"
                        title="Has alcanzado el límite de 10 puntos del plan gratuito"
                    >
                        Límite 10/10 · Hazte Premium
                    </Link>
                ) : (
                    <button
                        onClick={onIniciarCreacion}
                        className="absolute top-4 left-4 z-10 flex cursor-pointer items-center gap-1.5 rounded border-none bg-principal px-3 py-1.5 text-sm font-medium text-blanco shadow-md transition-colors hover:bg-cabecera"
                    >
                        + Nuevo punto
                    </button>
                ))}

            {/* Controles para manejar mapa */}
            <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
                <button
                    type="button"
                    onClick={onAlternarPantallaCompleta}
                    className="cursor-pointer rounded border border-borde-oscuro/10 bg-blanco p-1.5 text-cabecera shadow-md transition-colors hover:bg-fondo"
                    aria-label={
                        pantallaCompleta
                            ? 'Salir de pantalla completa'
                            : 'Ver en pantalla completa'
                    }
                    title={
                        pantallaCompleta
                            ? 'Salir de pantalla completa'
                            : 'Ver en pantalla completa'
                    }
                >
                    {pantallaCompleta ? (
                        <Minimize className="h-4 w-4" aria-hidden="true" />
                    ) : (
                        <Maximize className="h-4 w-4" aria-hidden="true" />
                    )}
                </button>

                <div className="m-0 flex flex-col overflow-hidden rounded border border-borde-oscuro/10 bg-blanco p-0 shadow-md">
                    <button
                        type="button"
                        onClick={onAcercarZoom}
                        className="cursor-pointer border-b border-borde-oscuro/10 bg-transparent p-1.5 text-cabecera transition-colors hover:bg-fondo"
                        aria-label="Acercar zoom"
                        title="Acercar zoom"
                    >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                        type="button"
                        onClick={onAlejarZoom}
                        className="cursor-pointer border-none bg-transparent p-1.5 text-cabecera transition-colors hover:bg-fondo"
                        aria-label="Alejar zoom"
                        title="Alejar zoom"
                    >
                        <Minus className="h-4 w-4" aria-hidden="true" />
                    </button>
                </div>
            </div>
        </section>
    );
}
