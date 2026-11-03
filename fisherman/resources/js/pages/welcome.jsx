import React from "react";
import MainLayout from "../layouts/mainLayout";
import Button from "../components/comunes/Button";

export default function Welcome(props) {
    return (
        <MainLayout>
            <section className="flex flex-col items-center text-center gap-6">
                <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-cabecera">
                    Tu mapa personal de pesca
                </h1>
                <p className="max-w-2xl text-lg text-borde-oscuro/80">
                    Guarda tus puntos, consulta mareas y tiempo, registra tus
                    capturas y encuentra tiendas de pesca cerca de ti.
                </p>

                <div className="flex flex-wrap justify-center gap-4 mt-2">
                    <Button
                        href="/register"
                        variante="primary"
                        texto="Crear Cuenta"
                    />
                    <Button
                        href="/login"
                        variante="secondary"
                        texto="Iniciar Sesión"
                    />
                </div>
            </section>

            <section className="flex flex-col gap-8">
                <h2 className="text-3xl font-bold text-cabecera">
                    Qué puedes hacer
                </h2>

                <ul className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <li className="border border-cabecera/20 rounded-xl p-6 bg-white/60 flex flex-col justify-between shadow-sm">
                        <h3 className="text-xl font-bold mb-3 text-cabecera">
                            Mapa de puntos
                        </h3>
                        <p className="text-sm text-borde-oscuro/80 leading-relaxed">
                            Marca tus lugares de pesca en un mapa personal y
                            añade notas y fotografías.
                        </p>
                    </li>

                    <li className="border border-cabecera/20 rounded-xl p-6 bg-white/60 flex flex-col justify-between shadow-sm">
                        <h3 className="text-xl font-bold mb-3 text-cabecera">
                            Mareas y tiempo
                        </h3>
                        <p className="text-sm text-borde-oscuro/80 leading-relaxed">
                            Consulta las mareas y la previsión del tiempo del
                            punto que elijas, antes de salir.
                        </p>
                    </li>

                    <li className="border border-cabecera/20 rounded-xl p-6 bg-white/60 flex flex-col justify-between shadow-sm">
                        <h3 className="text-xl font-bold mb-3 text-cabecera">
                            Registro de capturas
                        </h3>
                        <p className="text-sm text-borde-oscuro/80 leading-relaxed">
                            Guarda la especie, el peso y el tamaño de cada
                            captura y revisa tu histórico.
                        </p>
                    </li>
                </ul>
            </section>

            <section className="flex flex-col gap-8">
                <h2 className="text-3xl font-bold text-cabecera">Planes</h2>

                <ul className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <li className="border border-cabecera/20 rounded-xl p-6 bg-white/60 flex flex-col justify-between shadow-sm">
                        <div>
                            <h3 className="text-xl font-bold mb-2 text-cabecera">
                                Gratuito
                            </h3>
                            <p className="text-3xl font-bold mb-4 text-cabecera">
                                0 €
                            </p>
                        </div>
                        <ul className="text-sm text-borde-oscuro/80 flex flex-col gap-2 list-disc list-inside">
                            <li>Hasta 10 puntos de pesca</li>
                            <li>3 fotografías por punto</li>
                            <li>Previsión a 48 horas</li>
                            <li>Con publicidad</li>
                        </ul>
                    </li>

                    <li className="border border-cabecera/20 rounded-xl p-6 bg-white/60 flex flex-col justify-between shadow-sm">
                        <div>
                            <h3 className="text-xl font-bold mb-2 text-cabecera">
                                Premium mensual
                            </h3>
                            <p className="text-3xl font-bold mb-4 text-cabecera">
                                4,99 €{" "}
                                <span className="text-sm font-normal text-borde-oscuro/70">
                                    / mes
                                </span>
                            </p>
                        </div>
                        <ul className="text-sm text-borde-oscuro/80 flex flex-col gap-2 list-disc list-inside">
                            <li>Puntos y fotografías ilimitados</li>
                            <li>Previsión a 7 días</li>
                            <li>Sin publicidad</li>
                            <li>Soporte prioritario</li>
                        </ul>
                    </li>

                    <li className="border-2 border-punto-seleccionado rounded-xl p-6 bg-white/90 flex flex-col justify-between relative shadow-md">
                        <span className="absolute -top-3 right-6 bg-punto-seleccionado text-blanco text-xs font-bold px-3 py-1 rounded-full">
                            Mejor precio
                        </span>
                        <div>
                            <h3 className="text-xl font-bold mb-2 text-cabecera">
                                Premium anual
                            </h3>
                            <p className="text-3xl font-bold mb-4 text-cabecera">
                                39,99 €{" "}
                                <span className="text-sm font-normal text-borde-oscuro/70">
                                    / año
                                </span>
                            </p>
                        </div>
                        <ul className="text-sm text-borde-oscuro/80 flex flex-col gap-2 list-disc list-inside">
                            <li>Todo lo del plan mensual</li>
                            <li>Ahorras un 33 %</li>
                        </ul>
                    </li>
                </ul>
            </section>

            <section className="border border-cabecera/20 rounded-xl p-8 bg-white/60 flex flex-col md:flex-row justify-between items-center gap-6 mb-8 shadow-sm">
                <div className="flex flex-col gap-2 max-w-2xl">
                    <h3 className="text-2xl font-bold text-cabecera">
                        ¿Tienes una tienda de pesca o un negocio náutico?
                    </h3>
                    <p className="text-sm text-borde-oscuro/80">
                        Aparece en el mapa de los pescadores de tu zona. Paquete
                        Básico desde 30 € al mes y paquete Destacado por 100 €
                        al mes.
                    </p>
                </div>
                <Button
                    href="/negocios/registro"
                    variante="secondary"
                    texto="Registrar mi negocio"
                />
            </section>
        </MainLayout>
    );
}
