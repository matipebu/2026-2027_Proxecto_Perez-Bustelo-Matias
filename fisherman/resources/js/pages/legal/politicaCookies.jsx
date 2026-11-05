import React from "react";
import { Head, Link } from "@inertiajs/react";

export default function PoliticaCookies() {
return (
<>


        <section className="flex flex-col items-center justify-center w-full max-w-4xl mx-auto py-4">
            <div className="border border-cabecera/20 rounded-xl p-6 sm:p-10 bg-white/60 shadow-sm w-full flex flex-col gap-6 text-borde-oscuro">
                
                <div className="border-b border-cabecera/10 pb-4">
                    <h1 className="text-3xl font-bold tracking-tight text-cabecera font-bricolage">
                        Política de Cookies
                    </h1>
                    <p className="text-sm text-borde-oscuro/70 mt-1">
                        Información sobre el uso de cookies y archivos de almacenamiento en Fisherman.
                    </p>
                </div>

                <div className="flex flex-col gap-6 text-sm sm:text-base leading-relaxed">
                    
                    <article className="flex flex-col gap-2">
                        <h2 className="text-xl font-bold text-cabecera">1. ¿Qué son las cookies?</h2>
                        <p>
                            Una cookie es un pequeño archivo de texto que se almacena en tu navegador (ordenador, móvil o tablet) cuando visitas nuestra aplicación web. Su finalidad es recordar tus acciones y preferencias para mejorar tu experiencia de usuario.
                        </p>
                    </article>

                    <article className="flex flex-col gap-2">
                        <h2 className="text-xl font-bold text-cabecera">2. ¿Qué tipo de cookies utilizamos?</h2>
                        <p>En Fisherman utilizamos las siguientes cookies:</p>
                        <ul className="list-disc list-inside flex flex-col gap-2 pl-2">
                            <li><strong>Cookies técnicas y de sesión (Estrictamente necesarias):</strong> Son esenciales para el correcto funcionamiento de la plataforma. Permiten, por ejemplo, mantener la sesión de usuario abierta mientras navegas por el mapa, gestionar tu cuenta y garantizar la seguridad de la plataforma. Sin ellas, las funcionalidades principales de la app web no funcionarían.</li>
                            <li><strong>Cookies de terceros:</strong> Nuestra pasarela de pago (Stripe) puede instalar cookies técnicas y de seguridad estrictamente necesarias para prevenir fraudes y procesar el cobro de la suscripción Premium de forma segura.</li>
                        </ul>
                        <p className="mt-2 text-xs sm:text-sm bg-white/80 border border-cabecera/10 p-3 rounded-lg text-borde-oscuro/90">
                            Al tratarse de cookies estrictamente necesarias para la prestación del servicio solicitado (inicio de sesión y funcionamiento básico de la app), no requieren del consentimiento expreso del usuario según la LSSI-CE, aunque se informa de su existencia por transparencia.
                        </p>
                    </article>

                    <article className="flex flex-col gap-2">
                        <h2 className="text-xl font-bold text-cabecera">3. Gestión y eliminación de cookies</h2>
                        <p>
                            Puedes permitir, bloquear o eliminar las cookies instaladas en tu equipo mediante la configuración de las opciones de tu navegador (Chrome, Firefox, Safari, Edge, etc.). Ten en cuenta que si bloqueas las cookies técnicas, no podrás iniciar sesión ni utilizar tu mapa personal de pesca.
                        </p>
                    </article>

                </div>

                <div className="pt-4 border-t border-cabecera/10 flex justify-start">
                    <Link href="/" className="text-cabecera hover:text-punto-seleccionado font-bold text-sm transition-colors">
                        ← Volver al inicio
                    </Link>
                </div>

            </div>
        </section>
    </>
);


}