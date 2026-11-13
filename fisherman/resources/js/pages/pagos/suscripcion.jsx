import React from 'react';
import { Head, Link } from '@inertiajs/react';
import MainLayout from '@/layouts/mainLayout';

/**
 * VISTA PARA USUARIOS NORMALES (Hazte Premium)
 */
function PlanesUsuario() {
    return (
        <section className="flex flex-col w-full flex-1 p-4 md:p-8 max-w-5xl mx-auto gap-8 bg-fondo overflow-auto">
            <Head title="Hazte Premium" />

            <h1 className="text-3xl md:text-4xl font-bold text-cabecera m-0 pt-5">
                Hazte Premium
            </h1>
            <p className="text-borde-oscuro text-base m-0">
                Elige el plan que mejor se adapte a ti. Puedes cancelar cuando quieras.
            </p>

            <ul className="grid grid-cols-1 md:grid-cols-3 gap-6 m-0 p-0 list-none w-full">
                <li className="w-full flex border border-borde-oscuro/40 rounded-md p-6  flex-col gap-4  bg-blanco">
                    <span className="text-principal text-[11px] font-bold uppercase tracking-wider">
                        Tu plan actual
                    </span>
                    <h2 className="text-xl font-bold text-cabecera m-0">Gratuito</h2>
                    <p className="text-xl font-bold text-principal m-0 leading-tight">0 €</p>

                    <ul className="flex flex-col gap-3 m-0 p-0 list-none flex-1 mt-4">
                        <li className="text-[13px] text-borde-oscuro flex gap-2 items-start">
                            <span className="text-cabecera font-bold">•</span> Hasta 10 puntos de pesca
                        </li>
                        <li className="text-[13px] text-borde-oscuro flex gap-2 items-start">
                            <span className="text-cabecera font-bold">•</span> 3 fotografías por punto
                        </li>
                        <li className="text-[13px] text-borde-oscuro flex gap-2 items-start">
                            <span className="text-cabecera font-bold">•</span> Previsión a 48 horas
                        </li>
                        <li className="text-[13px] text-borde-oscuro flex gap-2 items-start">
                            <span className="text-cabecera font-bold">•</span> Con publicidad
                        </li>
                    </ul>
                </li>

                <li className="w-full flex border border-borde-oscuro/40 rounded-md p-6  flex-col gap-4 bg-blanco">
                    <h2 className="text-xl font-bold text-cabecera m-0">Premium mensual</h2>
                    <p className="text-xl font-bold text-principal m-0 leading-tight">4,99 € / mes</p>

                    <ul className="flex flex-col gap-3 m-0 p-0 list-none flex-1 mt-4">
                        <li className="text-[13px] text-borde-oscuro flex gap-2 items-start">
                            <span className="text-cabecera font-bold">•</span> Puntos y fotografías ilimitados
                        </li>
                        <li className="text-[13px] text-borde-oscuro flex gap-2 items-start">
                            <span className="text-cabecera font-bold">•</span> Previsión a 7 días
                        </li>
                        <li className="text-[13px] text-borde-oscuro flex gap-2 items-start">
                            <span className="text-cabecera font-bold">•</span> Sin publicidad
                        </li>
                        <li className="text-[13px] text-borde-oscuro flex gap-2 items-start">
                            <span className="text-cabecera font-bold">•</span> Soporte prioritario
                        </li>
                    </ul>

                    <button className="w-full bg-cabecera hover:bg-principal text-blanco font-medium py-2.5 rounded text-sm transition-colors mt-4 border-none cursor-pointer shadow-sm">
                        Elegir plan mensual
                    </button>
                </li>

                <li className="w-full flex border-2 border-principal rounded-md p-6  flex-col gap-4 bg-blanco shadow-sm">
                    <p className="text-principal text-[11px] font-bold uppercase tracking-wider">
                        Mejor precio
                    </p>
                    <h2 className="text-xl font-bold text-cabecera m-0">Premium anual</h2>
                    <p className="text-xl font-bold text-principal m-0 leading-tight">39,99 € / año</p>

                    <ul className="flex flex-col gap-3 m-0 p-0 list-none flex-1 mt-4">
                        <li className="text-[13px] text-borde-oscuro flex gap-2 items-start">
                            <span className="text-cabecera font-bold">•</span> Todo lo del plan mensual
                        </li>
                        <li className="text-[13px] text-borde-oscuro flex gap-2 items-start">
                            <span className="text-cabecera font-bold">•</span> Ahorras un 33 %
                        </li>
                    </ul>

                    <button className="w-full bg-cabecera hover:bg-principal text-blanco font-medium py-2.5 rounded text-sm transition-colors mt-4 border-none cursor-pointer shadow-sm">
                        Elegir plan anual
                    </button>
                </li>
            </ul>

            {/* Gestión de suscripción actual */}
            <div className="border border-borde-oscuro/40 rounded-md p-6 bg-blanco flex flex-col gap-5 mt-2">
                    <h3 className="text-lg font-bold text-cabecera m-0">Tu suscripción</h3>
                    <p className="text-sm text-borde-oscuro m-0">
                        Plan Premium anual, activo hasta el 28/09/2027.
                    </p>

                <button className="self-start bg-transparent border border-cabecera text-cabecera hover:bg-cabecera/5 font-medium py-2 px-6 rounded text-sm transition-colors cursor-pointer">
                    Cancelar suscripción
                </button>
            </div>
        </section>
    );
}

/**
 * VISTA PARA NEGOCIOS 
 */
function PlanesNegocio() {
    return (
        <section className="flex flex-col w-full flex-1 p-4 md:p-8 max-w-4xl mx-auto gap-8 bg-fondo">
            <Head title="Contratar anuncio" />

            <header className="flex flex-col gap-2 m-0 p-0">
                <h1 className="text-3xl md:text-4xl font-bold text-cabecera m-0">
                    Contratar anuncio
                </h1>
                <p className="text-borde-oscuro text-base m-0">
                    Elige cómo quieres aparecer en el mapa de los pescadores.
                </p>
            </header>

            <ul className="grid grid-cols-1 md:grid-cols-2 gap-6 m-0 p-0 list-none w-full">

                {/* 1. Plan Básico */}
                <li className="w-full flex">
                    <article className="border border-borde-oscuro/40 rounded-md p-6 flex flex-col gap-4 w-full bg-blanco">
                        <header className="flex flex-col gap-1 m-0 p-0 justify-end h-18">
                            <h2 className="text-xl font-bold text-cabecera m-0">Básico</h2>
                            <p className="text-xl font-bold text-principal m-0 leading-tight">30 € / mes</p>
                        </header>

                        <ul className="flex flex-col gap-3 m-0 p-0 list-none flex-1 mt-4">
                            <li className="text-[13px] text-borde-oscuro flex gap-2 items-start">
                                <span className="text-cabecera font-bold">•</span> Marcador en el mapa
                            </li>
                            <li className="text-[13px] text-borde-oscuro flex gap-2 items-start">
                                <span className="text-cabecera font-bold">•</span> Ficha con imagen, dirección, teléfono y horario
                            </li>
                        </ul>
                    </article>
                </li>

                {/* 2. Plan Destacado (Seleccionado) */}
                <li className="w-full flex">
                    <article className="border-2 border-principal rounded-md p-6 flex flex-col gap-4 w-full bg-blanco shadow-sm">
                        <header className="flex flex-col gap-1 m-0 p-0 h-18">
                            <span className="text-principal text-[11px] font-bold uppercase tracking-wider">
                                Seleccionado
                            </span>
                            <h2 className="text-xl font-bold text-cabecera m-0">Destacado</h2>
                            <p className="text-xl font-bold text-principal m-0 leading-tight">100 € / mes</p>
                        </header>

                        <ul className="flex flex-col gap-3 m-0 p-0 list-none flex-1 mt-4">
                            <li className="text-[13px] text-borde-oscuro flex gap-2 items-start">
                                <span className="text-cabecera font-bold">•</span> Marcador destacado y banner en tu zona
                            </li>
                            <li className="text-[13px] text-borde-oscuro flex gap-2 items-start">
                                <span className="text-cabecera font-bold">•</span> Ficha ampliada: imagen grande, descripción, web y oferta
                            </li>
                        </ul>
                    </article>
                </li>
            </ul>

            {/* Caja de Resumen con fondo beige/crema */}
            <article className="bg-[#f5f2eb] rounded-md p-6 flex flex-col gap-5 mt-2 border border-borde-oscuro/5 shadow-inner">
                <div className="flex flex-col gap-1 m-0 p-0">
                    <h3 className="text-lg font-bold text-cabecera m-0">Resumen</h3>
                    <p className="text-sm text-borde-oscuro m-0">
                        Paquete Destacado: 100 € al mes. Pago seguro con Stripe; puedes cancelar cuando quieras.
                    </p>
                </div>

                <button className="self-start bg-cabecera hover:bg-principal text-blanco font-medium py-2.5 px-6 rounded text-sm transition-colors cursor-pointer border-none shadow-sm">
                    Contratar y pagar
                </button>
            </article>

            <Link href="/" className="text-sm text-borde-oscuro hover:text-cabecera text-center mt-2 transition-colors">
                Cancelar
            </Link>
        </section>
    );
}


export default function PlanesPremium({ auth }) {

    const isNegocio = auth?.user?.rol === 'negocio';

    return isNegocio ? <PlanesNegocio /> : <PlanesUsuario />;
}

PlanesPremium.layout = (page) => <MainLayout>{page}</MainLayout>;