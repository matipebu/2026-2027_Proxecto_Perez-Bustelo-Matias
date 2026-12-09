import React, { useState, useRef, useEffect } from 'react';
import { Head, useForm, usePage } from '@inertiajs/react';
import { toast } from 'sonner';
import MapaLayout from '@/layouts/mapaLayout';
import { ajax } from '@/lib/ajax';
import {comprobarRequerido,crearValidador,mostrarErroresServidor,validarFormulario} from '@/lib/validacion';

const puntoFields = [
    {
        name: 'nombre',
        fn: comprobarRequerido('Introduce el nombre del punto.'),
    },
    {
        name: 'zona_id',
        fn: comprobarRequerido('Selecciona una zona para el punto.'),
    },
    {
        name: 'tipo',
        fn: comprobarRequerido('Selecciona el tipo de punto.'),
    },
    {
        name: 'lat',
        fn: crearValidador(
            (valor) =>
                valor !== '' && valor !== null && !Number.isNaN(Number(valor)),
            'Haz clic en el mapa para posicionar el punto.',
        ),
    },
];
import { ModalEliminarPunto } from '@/components/comunes/Modales';
import VistaMapa from '@/components/mapa/VistaMapa';
import FormularioPunto from '@/components/mapa/FormularioPunto';
import PanelDetalleNegocio from '@/components/mapa/PanelDetalleNegocio';
import PanelDetallePunto from '@/components/mapa/PanelDetallePunto';
import PanelListaPuntos from '@/components/mapa/PanelListaPuntos';

export default function MapaPuntos({
    puntos = [],
    zonas = [],
    anuncios = [],
    misNegocios = [],
    puntoInicial = null,
    modoEdicion = false,
    esPremium = false,
    limitePuntosGratuito = 10,
}) {
    const { auth } = usePage().props;
    const esPescador = auth?.user?.rol === 'pescador';
    const esNegocio = auth?.user?.rol === 'negocio';
    const limiteAlcanzado =
        esPescador && !esPremium && puntos.length >= limitePuntosGratuito;

    // Estados para manejar la pantalla completa
    const [pantallaCompleta, setPantallaCompleta] = useState(false);

    // Estados para manejar si se seleccionó un punto
    const [puntoSeleccionado, setPuntoSeleccionado] = useState(null);

    // Estados para la creación y edición de puntos
    const [creandoPunto, setCreandoPunto] = useState(false);
    const [editandoPunto, setEditandoPunto] = useState(null);

    // Coordenadas temporales al hacer clic en el mapa en creación o edición
    const [coordenadasNuevoPunto, setCoordenadasNuevoPunto] = useState(null);

    // Estado para confirmar eliminación de punto
    const [puntoAEliminar, setPuntoAEliminar] = useState(null);

    // Formulario de Inertia para guardar o actualizar el punto
    const {
        data,
        setData,
        post,
        put,
        processing,
        clearErrors,
        reset,
    } = useForm({
        nombre: '',
        zona_id: '',
        tipo: '',
        notas: '',
        lat: '',
        lng: '',
    });

    // Referencia al mapa y coordenadas pendientes de centrar antes del montaje inicial
    const mapRef = useRef(null);
    const coordsPendientesRef = useRef(null);
    const ultimaPeticionCoordRef = useRef(0);

    const handleMapRef = (map) => {
        mapRef.current = map;
        if (map && coordsPendientesRef.current) {
            map.flyTo(coordsPendientesRef.current, 14, { duration: 0.8 });
            coordsPendientesRef.current = null;
        }
    };

    //Centrar el mapa.
    const centrarMapa = (coords) => {
        if (coords?.[0] == null || coords?.[1] == null) return;
        if (mapRef.current) {
            mapRef.current.flyTo(coords, 14, { duration: 0.8 });
        } else {
            coordsPendientesRef.current = coords;
        }
    };

    // Botones de zoom y pantalla completa
    const acercarZoom = () => mapRef.current?.zoomIn();
    const alejarZoom = () => mapRef.current?.zoomOut();

    const alternarPantallaCompleta = () => {
        setPantallaCompleta(!pantallaCompleta);
        setTimeout(() => mapRef.current?.invalidateSize(), 300);
    };

    // Flujo de creación
    const iniciarCreacion = () => {
        if (!esPescador) return;
        if (limiteAlcanzado) {
            toast.error(
                `Has alcanzado el límite de ${limitePuntosGratuito} puntos del plan gratuito. Hazte Premium para añadir más.`,
            );
            return;
        }
        setCreandoPunto(true);
        setEditandoPunto(null);
        setPuntoSeleccionado(null);
        setCoordenadasNuevoPunto(null);
        reset();
    };

    //Cancelar Creacion
    const cancelarCreacion = () => {
        setCreandoPunto(false);
        setCoordenadasNuevoPunto(null);
        reset();
    };

    // Flujo de edición
    const iniciarEdicion = (punto) => {
        setEditandoPunto(punto);
        setCreandoPunto(false);
        setPuntoSeleccionado(punto);

        const lat = punto.coords?.[0] ?? punto.coordenadas?.lat ?? '';
        const lng = punto.coords?.[1] ?? punto.coordenadas?.lng ?? '';

        setData({
            nombre: punto.nombre || '',
            zona_id: punto.zona_id || '',
            tipo: punto.subtipo || '',
            notas: punto.notas || '',
            lat: lat,
            lng: lng,
        });

        if (lat && lng) {
            const latNum = Number(lat);
            const lngNum = Number(lng);
            setCoordenadasNuevoPunto({ lat: latNum, lng: lngNum });
            centrarMapa([latNum, lngNum]);
        }
    };
    
    const cancelarEdicion = () => {
        setEditandoPunto(null);
        setCoordenadasNuevoPunto(null);
        reset();
    };

    // Capturar coordenadas al pulsar sobre el mapa y detectar la zona por defecto con PostGIS
    const getCoordenadas = async (latlng) => {
        const requestId = ++ultimaPeticionCoordRef.current;

        setCoordenadasNuevoPunto(latlng);
        setData((prev) => ({
            ...prev,
            lat: latlng.lat,
            lng: latlng.lng,
        }));

        const res = await ajax({
            url: `/zonas/detectar?lat=${latlng.lat}&lng=${latlng.lng}`,
        });

        if (requestId !== ultimaPeticionCoordRef.current) return;

        setData((prev) => ({
            ...prev,
            zona_id: res.ok && res.data?.zona ? res.data.zona.id : '',
        }));
    };

    // Enviar nuevo punto al backend
    const guardarPunto = (e) => {
        e.preventDefault();
        if (!validarFormulario(puntoFields, data, clearErrors)) return;
        post('/puntos', {
            preserveScroll: true,
            onSuccess: () => {
                cancelarCreacion();
            },
            onError: mostrarErroresServidor,
        });
    };

    // Actualizar punto existente en el backend
    const actualizarPunto = (e) => {
        e.preventDefault();
        if (!validarFormulario(puntoFields, data, clearErrors)) return;
        put(`/puntos/${editandoPunto.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                const puntoActualizado = {
                    ...editandoPunto,
                    nombre: data.nombre,
                    zona_id: data.zona_id,
                    zona:
                        zonas.find((z) => String(z.id) === String(data.zona_id))
                            ?.nombre || editandoPunto.zona,
                    subtipo: data.tipo,
                    notas: data.notas,
                    coords: [Number(data.lat), Number(data.lng)],
                };
                setEditandoPunto(null);
                setCoordenadasNuevoPunto(null);
                setPuntoSeleccionado(puntoActualizado);
                centrarMapa(puntoActualizado.coords);
                reset();
            },
            onError: mostrarErroresServidor,
        });
    };

    // Puntos reales del usuario mapeados desde la base de datos
    const puntosUsuario = puntos.map((punto) => ({
        id: punto.id,
        marcadorKey: `punto-${punto.id}`,
        tipo: 'punto',
        nombre: punto.nombre,
        zona: punto.zona?.nombre || 'Sin zona',
        zona_id: punto.zona_id ?? punto.zona?.id ?? '',
        coords: [
            punto.coordenadas?.lat ?? punto.coordenadas?.[0],
            punto.coordenadas?.lng ?? punto.coordenadas?.[1],
        ],
        coordenadas: punto.coordenadas,
        notas: punto.notas,
        subtipo: punto.tipo,
        capturas_count: punto.capturas_count ?? 0,
    }));

    const mapearNegocio = (anuncio) => {
        const lat = anuncio.coordenadas?.lat ?? anuncio.coordenadas?.[0];
        const lng = anuncio.coordenadas?.lng ?? anuncio.coordenadas?.[1];

        return {
            id: anuncio.id,
            marcadorKey: `negocio-${anuncio.id}`,
            tipo: 'negocio',
            nombre: anuncio.nombre,
            tipo_paquete: anuncio.tipo_paquete,
            estado: anuncio.estado,
            etiquetas: anuncio.categorias ?? [],
            descripcion: anuncio.descripcion,
            direccion: anuncio.direccion,
            telefono: anuncio.telefono,
            horario: anuncio.horario,
            web: anuncio.web,
            oferta: anuncio.oferta,
            imagen: anuncio.imagen,
            coords:
                lat != null && lng != null ? [Number(lat), Number(lng)] : null,
        };
    };

    // Anuncios activos de negocios visibles para todos los usuarios
    const negociosActivos = anuncios
        .map(mapearNegocio)
        .filter((negocio) => negocio.coords !== null);

    // Negocios propios del usuario con rol negocio
    const negociosPropios = misNegocios.map(mapearNegocio);

    const marcadoresMapa = [...puntosUsuario, ...negociosActivos];

    // Cargar punto seleccionado o modo edición según props limpias de Laravel o URL
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const puntoObjetivoId = puntoInicial?.id || params.get('punto');
        const abrirModoEdicion =
            modoEdicion || ['1', 'true'].includes(params.get('editar'));

        if (puntoObjetivoId && puntosUsuario.length > 0) {
            const puntoEncontrado = puntosUsuario.find(
                (p) => String(p.id) === String(puntoObjetivoId),
            );
            if (puntoEncontrado) {
                if (abrirModoEdicion) {
                    iniciarEdicion(puntoEncontrado);
                } else {
                    setPuntoSeleccionado(puntoEncontrado);
                    centrarMapa(puntoEncontrado.coords);
                }
            }
        }
    }, [puntoInicial, modoEdicion, puntos]);

    const renderPanelLateral = () => {
        if (editandoPunto) {
            return (
                <FormularioPunto
                    modo="editar"
                    coordenadas={coordenadasNuevoPunto}
                    data={data}
                    setData={setData}
                    errors={errors}
                    zonas={zonas}
                    processing={processing}
                    onSubmit={actualizarPunto}
                    onCancelar={cancelarEdicion}
                />
            );
        }

        if (creandoPunto) {
            return (
                <FormularioPunto
                    modo="crear"
                    coordenadas={coordenadasNuevoPunto}
                    data={data}
                    setData={setData}
                    errors={errors}
                    zonas={zonas}
                    processing={processing}
                    onSubmit={guardarPunto}
                    onCancelar={cancelarCreacion}
                />
            );
        }

        if (puntoSeleccionado?.tipo === 'negocio') {
            return (
                <PanelDetalleNegocio
                    punto={puntoSeleccionado}
                    onCerrar={() => setPuntoSeleccionado(null)}
                />
            );
        }

        if (puntoSeleccionado?.tipo === 'punto') {
            return (
                <PanelDetallePunto
                    key={`${puntoSeleccionado.id}-${puntoSeleccionado.coords?.[0]}-${puntoSeleccionado.coords?.[1]}`}
                    punto={puntoSeleccionado}
                    onCerrar={() => setPuntoSeleccionado(null)}
                    onEditar={iniciarEdicion}
                    onEliminar={setPuntoAEliminar}
                />
            );
        }

        return (
            <PanelListaPuntos
                puntos={puntosUsuario}
                anuncios={negociosActivos}
                misNegocios={negociosPropios}
                esPescador={esPescador}
                esNegocio={esNegocio}
                esPremium={esPremium}
                limitePuntosGratuito={limitePuntosGratuito}
                onSeleccionarNegocio={(negocio) => {
                    setPuntoSeleccionado(negocio);
                    centrarMapa(negocio.coords);
                }}
                onSeleccionarPunto={(punto) => {
                    setPuntoSeleccionado(punto);
                    centrarMapa(punto.coords);
                }}
            />
        );
    };

    return (
        <>
            <Head title="Mapa" />

            <VistaMapa
                mapRef={handleMapRef}
                puntos={marcadoresMapa}
                puntoSeleccionado={puntoSeleccionado}
                editandoPunto={editandoPunto}
                creandoPunto={creandoPunto}
                coordenadasNuevoPunto={coordenadasNuevoPunto}
                pantallaCompleta={pantallaCompleta}
                puedeCrearPunto={esPescador}
                limiteAlcanzado={limiteAlcanzado}
                onAlternarPantallaCompleta={alternarPantallaCompleta}
                onAcercarZoom={acercarZoom}
                onAlejarZoom={alejarZoom}
                onIniciarCreacion={iniciarCreacion}
                onSeleccionarPunto={setPuntoSeleccionado}
                onMapClick={getCoordenadas}
            />

            {!pantallaCompleta && (
                <section className="relative z-20 flex h-full w-full shrink-0 flex-col gap-3 overflow-hidden border-t border-borde-oscuro/20 bg-fondo p-3 shadow-inner md:w-100 md:border-t-0 md:border-l">
                    {renderPanelLateral()}
                </section>
            )}

            <ModalEliminarPunto
                punto={puntoAEliminar}
                onCerrar={() => setPuntoAEliminar(null)}
                onEliminado={() => {
                    setPuntoSeleccionado(null);
                    setEditandoPunto(null);
                    setCoordenadasNuevoPunto(null);
                }}
            />
        </>
    );
}

MapaPuntos.layout = (page) => <MapaLayout>{page}</MapaLayout>;
