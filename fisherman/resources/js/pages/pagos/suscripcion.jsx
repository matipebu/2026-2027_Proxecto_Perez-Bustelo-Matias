import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import MainLayout from '@/layouts/mainLayout';

const PLANES_USUARIO = [
    {
        id: 'gratuito',
        nombre: 'Gratuito',
        precio: '0 €',
        etiquetaExtra: null,
        ventajas: [
            'Hasta 10 puntos de pesca',
            '3 fotografías por punto',
            'Previsión a 48 horas',
            'Con publicidad',
        ],
        textoBoton: null,
    },
    {
        id: 'mensual',
        nombre: 'Premium mensual',
        precio: '4,99 € / mes',
        etiquetaExtra: null,
        ventajas: [
            'Puntos y fotografías ilimitados',
            'Previsión a 7 días',
            'Sin publicidad',
            'Soporte prioritario',
        ],
        textoBoton: 'Elegir plan mensual',
    },
    {
        id: 'anual',
        nombre: 'Premium anual',
        precio: '39,99 € / año',
        etiquetaExtra: 'Mejor precio',
        ventajas: ['Todo lo del plan mensual', 'Ahorras un 33 %'],
        textoBoton: 'Elegir plan anual',
    },
];

const PLANES_NEGOCIO = [
    {
        id: 'basico',
        nombre: 'Básico',
        precioTexto: '30 € / mes',
        precioResumen: '30 € al mes',
        ventajas: [
            'Marcador en el mapa',
            'Ficha con imagen, dirección, teléfono y horario',
        ],
    },
    {
        id: 'destacado',
        nombre: 'Destacado',
        precioTexto: '100 € / mes',
        precioResumen: '100 € al mes',
        ventajas: [
            'Marcador destacado y banner en tu zona',
            'Ficha ampliada: imagen grande, descripción, web y oferta',
        ],
    },
];

/**
 * VISTA PARA USUARIOS NORMALES (Hazte Premium)
 */
function PlanesUsuario({ planActual = 'gratuito', suscripcionActual = null }) {
    return (
        <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 overflow-auto bg-fondo p-4 md:p-8">
            <Head title="Hazte Premium" />

            <h1 className="m-0 pt-5 text-3xl font-bold text-cabecera md:text-4xl">
                Hazte Premium
            </h1>
            <p className="m-0 text-base text-borde-oscuro">
                Elige el plan que mejor se adapte a ti. Puedes cancelar cuando
                quieras.
            </p>

            <ul className="m-0 grid w-full list-none grid-cols-1 gap-6 p-0 md:grid-cols-3">
                {PLANES_USUARIO.map((plan) => {
                    const esActual = planActual === plan.id;
                    const etiqueta = esActual
                        ? 'Tu plan actual'
                        : plan.etiquetaExtra;

                    return (
                        <li
                            key={plan.id}
                            className={`flex w-full flex-col gap-4 rounded-md bg-blanco p-6 ${
                                esActual
                                    ? 'border-2 border-principal shadow-sm'
                                    : 'border border-borde-oscuro/40'
                            }`}
                        >
                            {etiqueta && (
                                <span className="text-[11px] font-bold tracking-wider text-principal uppercase">
                                    {etiqueta}
                                </span>
                            )}
                            <h2 className="m-0 text-xl font-bold text-cabecera">
                                {plan.nombre}
                            </h2>
                            <p className="m-0 text-xl leading-tight font-bold text-principal">
                                {plan.precio}
                            </p>

                            <ul className="m-0 mt-4 flex flex-1 list-none flex-col gap-3 p-0">
                                {plan.ventajas.map((ventaja) => (
                                    <li
                                        key={ventaja}
                                        className="flex items-start gap-2 text-[13px] text-borde-oscuro"
                                    >
                                        <span className="font-bold text-cabecera">
                                            •
                                        </span>{' '}
                                        {ventaja}
                                    </li>
                                ))}
                            </ul>

                            {plan.textoBoton && (
                                <button
                                    type="button"
                                    disabled={esActual}
                                    className={`mt-4 w-full rounded border-none py-2.5 text-sm font-medium shadow-sm transition-colors ${
                                        esActual
                                            ? 'cursor-default bg-principal/15 text-principal'
                                            : 'cursor-pointer bg-cabecera text-blanco hover:bg-principal'
                                    }`}
                                >
                                    {esActual ? 'Plan actual' : plan.textoBoton}
                                </button>
                            )}
                        </li>
                    );
                })}
            </ul>

            {/* Gestión de suscripción actual */}
            <div className="mt-2 flex flex-col gap-5 rounded-md border border-borde-oscuro/40 bg-blanco p-6">
                <h3 className="m-0 text-lg font-bold text-cabecera">
                    Tu suscripción
                </h3>
                {suscripcionActual ? (
                    <>
                        <p className="m-0 text-sm text-borde-oscuro">
                            Plan Premium {suscripcionActual.tipo}
                            {suscripcionActual.fecha_fin
                                ? `, activo hasta el ${suscripcionActual.fecha_fin}.`
                                : ' activo.'}
                        </p>

                        <button
                            type="button"
                            className="cursor-pointer self-start rounded border border-cabecera bg-transparent px-6 py-2 text-sm font-medium text-cabecera transition-colors hover:bg-cabecera/5"
                        >
                            Cancelar suscripción
                        </button>
                    </>
                ) : (
                    <p className="m-0 text-sm text-borde-oscuro">
                        Actualmente estás en el plan Gratuito. Elige un plan
                        Premium para desbloquear todas las ventajas.
                    </p>
                )}
            </div>
        </section>
    );
}

/**
 * VISTA PARA NEGOCIOS
 */
function PlanesNegocio({ planActual = null, anuncioActual = null }) {
    const [planSeleccionado, setPlanSeleccionado] = useState(
        planActual || 'destacado',
    );
    const paqueteSeleccionado =
        PLANES_NEGOCIO.find((p) => p.id === planSeleccionado) ||
        PLANES_NEGOCIO[1];
    const esMismoPlanActual = planActual === planSeleccionado;

    return (
        <section className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-8 bg-fondo p-4 md:p-8">
            <Head title="Contratar anuncio" />

            <header className="m-0 flex flex-col gap-2 p-0">
                <h1 className="m-0 text-3xl font-bold text-cabecera md:text-4xl">
                    Contratar anuncio
                </h1>
                <p className="m-0 text-base text-borde-oscuro">
                    Elige cómo quieres aparecer en el mapa de los pescadores.
                </p>
            </header>

            <ul className="m-0 grid w-full list-none grid-cols-1 gap-6 p-0 md:grid-cols-2">
                {PLANES_NEGOCIO.map((plan) => {
                    const esActual = planActual === plan.id;
                    const estaSeleccionado = planSeleccionado === plan.id;

                    return (
                        <li key={plan.id} className="flex w-full">
                            <article
                                onClick={() => setPlanSeleccionado(plan.id)}
                                className={`flex w-full cursor-pointer flex-col gap-4 rounded-md bg-blanco p-6 transition-colors ${
                                    esActual || estaSeleccionado
                                        ? 'border-2 border-principal shadow-sm'
                                        : 'border border-borde-oscuro/40 hover:border-cabecera/60'
                                }`}
                            >
                                <header className="m-0 flex h-18 flex-col justify-end gap-1 p-0">
                                    {(esActual || estaSeleccionado) && (
                                        <span className="text-[11px] font-bold tracking-wider text-principal uppercase">
                                            {esActual
                                                ? 'Tu plan actual'
                                                : 'Seleccionado'}
                                        </span>
                                    )}
                                    <h2 className="m-0 text-xl font-bold text-cabecera">
                                        {plan.nombre}
                                    </h2>
                                    <p className="m-0 text-xl leading-tight font-bold text-principal">
                                        {plan.precioTexto}
                                    </p>
                                </header>

                                <ul className="m-0 mt-4 flex flex-1 list-none flex-col gap-3 p-0">
                                    {plan.ventajas.map((ventaja) => (
                                        <li
                                            key={ventaja}
                                            className="flex items-start gap-2 text-[13px] text-borde-oscuro"
                                        >
                                            <span className="font-bold text-cabecera">
                                                •
                                            </span>{' '}
                                            {ventaja}
                                        </li>
                                    ))}
                                </ul>
                            </article>
                        </li>
                    );
                })}
            </ul>

            {/* Caja de Resumen con fondo beige/crema */}
            <article className="mt-2 flex flex-col gap-5 rounded-md border border-borde-oscuro/5 bg-[#f5f2eb] p-6 shadow-inner">
                <div className="m-0 flex flex-col gap-1 p-0">
                    <h3 className="m-0 text-lg font-bold text-cabecera">
                        Resumen
                    </h3>
                    {anuncioActual && (
                        <p className="m-0 text-xs font-medium text-cabecera/80">
                            Plan actual ({anuncioActual.nombre_negocio}):
                            Paquete{' '}
                            {anuncioActual.tipo_paquete === 'destacado'
                                ? 'Destacado'
                                : 'Básico'}{' '}
                            ·{' '}
                            {anuncioActual.estado === 'activo'
                                ? anuncioActual.fecha_fin_contrato
                                    ? `activo hasta el ${anuncioActual.fecha_fin_contrato}`
                                    : 'activo'
                                : 'pendiente de aprobación'}
                            .
                        </p>
                    )}
                    <p className="m-0 text-sm text-borde-oscuro">
                        Paquete {paqueteSeleccionado.nombre}:{' '}
                        {paqueteSeleccionado.precioResumen}. Pago seguro con
                        Stripe; puedes cancelar cuando quieras.
                    </p>
                </div>

                <button
                    type="button"
                    disabled={esMismoPlanActual}
                    className={`self-start rounded border-none px-6 py-2.5 text-sm font-medium shadow-sm transition-colors ${
                        esMismoPlanActual
                            ? 'cursor-default bg-principal/15 text-principal'
                            : 'cursor-pointer bg-cabecera text-blanco hover:bg-principal'
                    }`}
                >
                    {esMismoPlanActual
                        ? 'Plan actual activo'
                        : 'Contratar y pagar'}
                </button>
            </article>

            <Link
                href="/"
                className="mt-2 text-center text-sm text-borde-oscuro transition-colors hover:text-cabecera"
            >
                Cancelar
            </Link>
        </section>
    );
}

export default function PlanesPremium({
    auth,
    planActual = null,
    suscripcionActual = null,
    anuncioActual = null,
}) {
    const isNegocio = auth?.user?.rol === 'negocio';

    return isNegocio ? (
        <PlanesNegocio planActual={planActual} anuncioActual={anuncioActual} />
    ) : (
        <PlanesUsuario
            planActual={planActual || 'gratuito'}
            suscripcionActual={suscripcionActual}
        />
    );
}

PlanesPremium.layout = (page) => <MainLayout>{page}</MainLayout>;
