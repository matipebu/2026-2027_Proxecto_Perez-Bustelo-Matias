import React from "react";
import { Head, Link } from "@inertiajs/react";

export default function AvisoLegal() {
    return (
        <>


            <section className="flex flex-col items-center justify-center w-full max-w-4xl mx-auto py-4">
                <div className="border border-cabecera/20 rounded-xl p-6 sm:p-10 bg-white/60 shadow-sm w-full flex flex-col gap-6 text-borde-oscuro">

                    <div className="border-b border-cabecera/10 pb-4">
                        <h1 className="text-3xl font-bold tracking-tight text-cabecera font-bricolage">
                            Aviso Legal
                        </h1>
                        <p className="text-sm text-borde-oscuro/70 mt-1">
                            Información general sobre la plataforma Fisherman y sus condiciones de uso.
                        </p>
                    </div>

                    <div className="flex flex-col gap-6 text-sm sm:text-base leading-relaxed">

                        {/* Sección de Normativa común solicitada */}
                        <div className="bg-white/80 border border-cabecera/10 p-5 rounded-lg flex flex-col gap-3">
                            <h2 className="text-lg font-bold text-cabecera">5. Normativa aplicable al proyecto</h2>
                            <p>
                                El proyecto Fisherman, al tratarse de un sistema de información que gestiona datos personales de los usuarios (nombre, email, localización de los puntos de pesca, datos de pago), debe cumplir la siguiente normativa vigente:
                            </p>
                            <ul className="list-disc list-inside flex flex-col gap-1 pl-2 text-borde-oscuro/90">
                                <li>Ley Orgánica 3/2018, de 5 de diciembre, de Protección de Datos Personales y garantía de los derechos digitales (LOPDGDD).</li>
                                <li>Reglamento General de Protección de Datos (RGPD/GDPR), Reglamento (UE) 2016/679.</li>
                                <li>Ley 34/2002, de 11 de julio, de Servicios de la Sociedad de la Información y de Comercio Electrónico (LSSI-CE).</li>
                                <li>Normativa PCI DSS: aunque Fisherman no gestiona directamente los datos de las tarjetas de pago (delegados en la pasarela Stripe).</li>
                            </ul>
                            <p className="mt-2 text-xs text-borde-oscuro/80">
                                <strong>Responsable del tratamiento:</strong> Matías Pérez Bustelo, con domicilio en Galicia/España y correo: <a href="mailto:contacto@fishermanapp.com" className="text-cabecera font-bold underline">contacto@fishermanapp.com</a> / <a href="mailto:contacto@fishermanapp.gal" className="text-cabecera font-bold underline">contacto@fishermanapp.gal</a>.
                            </p>
                        </div>

                        <article className="flex flex-col gap-2">
                            <h2 className="text-xl font-bold text-cabecera">1. Información general</h2>
                            <p>
                                En cumplimiento del artículo 10 de la Ley 34/2002, de 11 de julio, de Servicios de la Sociedad de la Información y Comercio Electrónico (LSSI-CE), se informa a los usuarios de que el titular de la aplicación web <strong>"Fisherman"</strong> (en adelante, la plataforma) es:
                            </p>
                            <ul className="list-none pl-4 flex flex-col gap-1 mt-2 font-medium">
                                <li>Titular: Matías Pérez Bustelo</li>
                                <li>NIF/DNI: 111111111M</li>
                                <li>Domicilio: Galicia, España</li>
                                <li>Correo electrónico de contacto: <a href="mailto:contacto@fishermanapp.gal" className="text-cabecera underline">contacto@fishermanapp.gal</a></li>
                            </ul>
                        </article>

                        <article className="flex flex-col gap-2">
                            <h2 className="text-xl font-bold text-cabecera">2. Objeto y ámbito de aplicación</h2>
                            <p>
                                El presente Aviso Legal establece las condiciones generales de uso que regulan el acceso, navegación y utilización de la plataforma Fisherman por parte de cualquier usuario (registrado o anónimo). El acceso a la web implica la aceptación expresa y sin reservas de todas las disposiciones incluidas en este Aviso Legal.
                            </p>
                        </article>

                        <article className="flex flex-col gap-2">
                            <h2 className="text-xl font-bold text-cabecera">3. Condiciones de uso de la plataforma</h2>
                            <p>
                                El usuario se compromete a utilizar la aplicación web, sus servicios y contenidos de forma lícita, de acuerdo con la legislación vigente, la buena fe y el orden público. Queda terminantemente prohibido el uso de la plataforma con fines ilícitos, lesivos para el titular o terceros, o que puedan dañar o impedir el normal funcionamiento de la web.
                            </p>
                        </article>

                        <article className="flex flex-col gap-2">
                            <h2 className="text-xl font-bold text-cabecera">4. Propiedad Intelectual e Industrial</h2>
                            <p>
                                Todos los derechos de propiedad intelectual e industrial sobre el diseño web, logotipos, código fuente (incluyendo React, Laravel, etc.), textos y elementos gráficos de Fisherman son titularidad exclusiva de Matías Pérez Bustelo. Queda expresamente prohibida la reproducción, distribución, comunicación pública y transformación de dichos elementos sin la autorización previa y por escrito del titular.
                            </p>
                        </article>

                        <article className="flex flex-col gap-2">
                            <h2 className="text-xl font-bold text-cabecera">5. Exclusión de garantías y responsabilidad</h2>
                            <ul className="list-disc list-inside flex flex-col gap-2 pl-2">
                                <li><strong>Datos meteorológicos y de mareas:</strong> Fisherman utiliza APIs de terceros (como AEMET o Puertos del Estado) para ofrecer previsiones. El titular no se hace responsable de las posibles inexactitudes, errores o caídas en los datos suministrados por estas fuentes externas.</li>
                                <li><strong>Uso de la aplicación:</strong> El titular no se hace responsable de los daños o perjuicios de cualquier naturaleza que pudieran derivarse del uso incorrecto de la aplicación por parte de los usuarios, ni de posibles caídas del servicio técnico o del hosting.</li>
                            </ul>
                        </article>

                        <article className="flex flex-col gap-2">
                            <h2 className="text-xl font-bold text-cabecera">6. Legislación aplicable y jurisdicción</h2>
                            <p>
                                Para la resolución de todas las controversias o cuestiones relacionadas con la presente aplicación web o de las actividades en ella desarrolladas, será de aplicación la legislación española, a la que se someten expresamente las partes, siendo competentes para la resolución de todos los conflictos derivados o relacionados con su uso los Juzgados y Tribunales competentes de Galicia.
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