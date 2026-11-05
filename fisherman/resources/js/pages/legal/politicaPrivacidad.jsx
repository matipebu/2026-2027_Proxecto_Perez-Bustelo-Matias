import React from "react";
import { Head, Link } from "@inertiajs/react";

export default function PoliticaPrivacidad() {
    return (
        <>


            <section className="flex flex-col items-center justify-center w-full max-w-4xl mx-auto py-4">
                <div className="border border-cabecera/20 rounded-xl p-6 sm:p-10 bg-white/60 shadow-sm w-full flex flex-col gap-6 text-borde-oscuro">

                    <div className="border-b border-cabecera/10 pb-4">
                        <h1 className="text-3xl font-bold tracking-tight text-cabecera font-bricolage">
                            Política de Privacidad
                        </h1>
                        <p className="text-sm text-borde-oscuro/70 mt-1">
                            Información detallada sobre el tratamiento de tus datos personales en Fisherman.
                        </p>
                    </div>

                    <div className="flex flex-col gap-6 text-sm sm:text-base leading-relaxed">

                        <article className="flex flex-col gap-2">
                            <h2 className="text-xl font-bold text-cabecera">1. Responsable del Tratamiento</h2>
                            <p>
                                El responsable del tratamiento de sus datos es <strong>Matías Pérez Bustelo</strong> (NIF: 111111111M), con domicilio en Galicia, España, y correo electrónico de contacto: <a href="mailto:contacto@fishermanapp.gal" className="text-cabecera underline">contacto@fishermanapp.gal</a>.
                            </p>
                        </article>

                        <article className="flex flex-col gap-2">
                            <h2 className="text-xl font-bold text-cabecera">2. Datos que recogemos y Finalidad del tratamiento</h2>
                            <p>En Fisherman recogemos los datos estrictamente necesarios para ofrecer nuestro servicio:</p>
                            <ul className="list-disc list-inside flex flex-col gap-2 pl-2">
                                <li><strong>Datos de cuenta (nombre, email):</strong> Para gestionar su registro, inicio de sesión, y envío de notificaciones operativas.</li>
                                <li><strong>Datos de uso y localización (coordenadas de puntos de pesca, capturas):</strong> Para ofrecer la funcionalidad principal del mapa personal y conectar dicha ubicación con las previsiones meteorológicas y de mareas.</li>
                                <li><strong>Datos de facturación:</strong> Para procesar los pagos de las suscripciones Premium y los servicios de publicidad para negocios.</li>
                            </ul>
                        </article>

                        <article className="flex flex-col gap-2">
                            <h2 className="text-xl font-bold text-cabecera">3. Base legal para el tratamiento</h2>
                            <p>
                                El tratamiento de sus datos se legitima mediante el consentimiento expreso otorgado al marcar la casilla de aceptación en el registro, y en la ejecución del contrato de servicios cuando contrata una suscripción o utiliza las funciones de la app.
                            </p>
                        </article>

                        <article className="flex flex-col gap-2">
                            <h2 className="text-xl font-bold text-cabecera">4. Conservación de los datos</h2>
                            <p>
                                Los datos personales se mantendrán mientras su cuenta de usuario siga activa. Si solicita la baja, sus datos se bloquearán y se conservarán únicamente durante el tiempo exigido por la legislación fiscal y tributaria aplicable.
                            </p>
                        </article>

                        <article className="flex flex-col gap-2">
                            <h2 className="text-xl font-bold text-cabecera">5. Destinatarios de los datos</h2>
                            <p>
                                Sus datos no se venderán ni cederán a terceros para fines comerciales. Únicamente se compartirán con proveedores estrictamente necesarios para el funcionamiento de la web. En concreto, los datos de pago y facturación se gestionan de forma segura a través de la pasarela <strong>Stripe</strong>, que cumple con la normativa europea y los estándares de seguridad PCI DSS.
                            </p>
                        </article>

                        <article className="flex flex-col gap-2">
                            <h2 className="text-xl font-bold text-cabecera">6. Derechos del Usuario</h2>
                            <p>
                                Como usuario, tiene derecho a acceder a sus datos, rectificarlos, solicitar su supresión (derecho al olvido), limitar su tratamiento, oponerse al mismo y solicitar la portabilidad de los datos. Puede ejercer estos derechos enviando un correo electrónico a <a href="mailto:contacto@fishermanapp.gal" className="text-cabecera underline">contacto@fishermanapp.gal</a>, adjuntando una copia de su DNI o documento equivalente. Asimismo, le informamos de que tiene derecho a presentar una reclamación ante la Agencia Española de Protección de Datos (AEPD) si considera que sus derechos han sido vulnerados.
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