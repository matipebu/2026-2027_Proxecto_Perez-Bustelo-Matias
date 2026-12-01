import React, { useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import { LayoutDashboard, Store, Users, CreditCard, Compass, Shield } from 'lucide-react';
import { toast } from 'sonner';
import MainLayout from '@/layouts/mainLayout';
import AdminResumen from '@/components/admin/AdminResumen';
import AdminAnuncios from '@/components/admin/AdminAnuncios';
import AdminUsuarios from '@/components/admin/AdminUsuarios';
import AdminSuscripciones from '@/components/admin/AdminSuscripciones';
import AdminZonas from '@/components/admin/AdminZonas';

const TABS = [
    { id: 'resumen', etiqueta: 'Resumen', icono: LayoutDashboard },
    { id: 'anuncios', etiqueta: 'Anuncios', icono: Store },
    { id: 'usuarios', etiqueta: 'Usuarios', icono: Users },
    { id: 'suscripciones', etiqueta: 'Suscripciones', icono: CreditCard },
    { id: 'zonas', etiqueta: 'Zonas', icono: Compass },
];

export default function AdminIndex({
    estadisticas,
    usuarios = [],
    anuncios = [],
    suscripciones = [],
    zonas = [],
}) {
    const { auth } = usePage().props;
    const [tabActiva, setTabActiva] = useState('resumen');

    const aprobarAnuncioRapido = (anuncio) => {
        router.patch(
            `/admin/anuncios/${anuncio.id}/estado`,
            { estado: 'activo' },
            {
                preserveScroll: true,
                onError: () => toast.error('No se pudo aprobar el anuncio.'),
            }
        );
    };

    return (
        <section className="flex flex-col w-full flex-1 p-4 md:p-8 max-w-7xl mx-auto gap-6 bg-fondo">
            <Head title="Panel de Administración" />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-xl bg-cabecera text-blanco flex items-center justify-center shadow-sm">
                        <Shield className="w-5 h-5" />
                    </span>
                    <div>
                        <h2 className="text-2xl md:text-3xl font-bold text-cabecera m-0 leading-tight">
                            Panel de Administración
                        </h2>
                        <p className="text-xs text-borde-oscuro/70 m-0">
                            Gestión global de usuarios, anuncios de negocios, suscripciones y zonas
                        </p>
                    </div>
                </div>
            </div>

            {/* Navegación por pestañas */}
            <nav
                aria-label="Secciones de administración"
                className="flex flex-wrap gap-2 bg-blanco p-1.5 rounded-xl border border-borde-oscuro/10 shadow-sm"
            >
                {TABS.map(({ id, etiqueta, icono: Icono }) => {
                    const activa = tabActiva === id;
                    const mostrarPendientes = id === 'anuncios' && estadisticas.anunciosPendientes > 0;

                    return (
                        <button
                            key={id}
                            type="button"
                            onClick={() => setTabActiva(id)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
                                activa
                                    ? 'bg-cabecera text-blanco shadow-sm'
                                    : 'text-cabecera hover:bg-fondo'
                            }`}
                        >
                            <Icono className="w-4 h-4" />
                            <span>{etiqueta}</span>
                            {mostrarPendientes && (
                                <span
                                    className={`text-[11px] px-1.5 py-0.2 rounded-full font-bold ${
                                        activa
                                            ? 'bg-amber-400 text-cabecera'
                                            : 'bg-amber-100 text-amber-800'
                                    }`}
                                >
                                    {estadisticas.anunciosPendientes}
                                </span>
                            )}
                        </button>
                    );
                })}
            </nav>

            {/* Contenido de la pestaña activa */}
            {tabActiva === 'resumen' && (
                <AdminResumen
                    estadisticas={estadisticas}
                    anuncios={anuncios}
                    onCambiarTab={setTabActiva}
                    onAprobarAnuncio={aprobarAnuncioRapido}
                />
            )}

            {tabActiva === 'anuncios' && <AdminAnuncios anuncios={anuncios} />}

            {tabActiva === 'usuarios' && (
                <AdminUsuarios usuarios={usuarios} usuarioActualId={auth.user?.id} />
            )}

            {tabActiva === 'suscripciones' && (
                <AdminSuscripciones suscripciones={suscripciones} />
            )}

            {tabActiva === 'zonas' && (
                <AdminZonas
                    zonas={zonas}
                    puntosSinZona={estadisticas.puntosSinZona}
                />
            )}
        </section>
    );
}

AdminIndex.layout = (page) => <MainLayout>{page}</MainLayout>;
