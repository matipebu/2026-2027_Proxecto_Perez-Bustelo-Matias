import React from "react";
import Button from "../components/comunes/Button";
import { Fish, Map, Waves, Camera, Check, Store } from "lucide-react";

export default function Welcome(props) {
    return (
        <>
            <section 
                className="relative w-[100vw] left-1/2 -translate-x-1/2 flex flex-col items-center text-center gap-6 pt-16 pb-12 mb-8 bg-cover bg-center bg-no-repeat shadow-md "
                style={{ 
                    backgroundImage: "linear-gradient(rgba(255, 255, 255, 0.6), rgba(255, 255, 255, 0.6)), url('/images/fondo-ola.png')" 
                }}>
                    
                <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-cabecera flex items-center justify-center gap-3">
                    Tu mapa personal de pesca
                    <Fish className="w-10 h-10 text-punto-seleccionado hidden sm:block" strokeWidth={2.5} />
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
                        className="font-bold"
                    />
                </div>
            </section>

            <section className="flex flex-col gap-8 mt-4">
                <h2 className="text-3xl font-bold text-cabecera">
                    Qué puedes hacer
                </h2>

                <ul className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <li className="border border-cabecera/20 rounded-xl p-6 bg-white/60 flex flex-col justify-start shadow-sm transition-transform hover:-translate-y-1 hover:shadow-md">
                        <div className="bg-cabecera/10 w-12 h-12 rounded-full flex items-center justify-center mb-4 text-cabecera">
                            <Map className="w-6 h-6" strokeWidth={2} />
                        </div>
                        <h3 className="text-xl font-bold mb-2 text-cabecera">
                            Mapa de puntos
                        </h3>
                        <p className="text-sm text-borde-oscuro/80 leading-relaxed">
                            Marca tus lugares de pesca en un mapa personal y
                            añade notas y fotografías.
                        </p>
                    </li>

                    <li className="border border-cabecera/20 rounded-xl p-6 bg-white/60 flex flex-col justify-start shadow-sm transition-transform hover:-translate-y-1 hover:shadow-md">
                        <div className="bg-cabecera/10 w-12 h-12 rounded-full flex items-center justify-center mb-4 text-cabecera">
                            <Waves className="w-6 h-6" strokeWidth={2} />
                        </div>
                        <h3 className="text-xl font-bold mb-2 text-cabecera">
                            Mareas y tiempo
                        </h3>
                        <p className="text-sm text-borde-oscuro/80 leading-relaxed">
                            Consulta las mareas y la previsión del tiempo del
                            punto que elijas, antes de salir.
                        </p>
                    </li>

                    <li className="border border-cabecera/20 rounded-xl p-6 bg-white/60 flex flex-col justify-start shadow-sm transition-transform hover:-translate-y-1 hover:shadow-md">
                        <div className="bg-cabecera/10 w-12 h-12 rounded-full flex items-center justify-center mb-4 text-cabecera">
                            <Camera className="w-6 h-6" strokeWidth={2} />
                        </div>
                        <h3 className="text-xl font-bold mb-2 text-cabecera">
                            Registro de capturas
                        </h3>
                        <p className="text-sm text-borde-oscuro/80 leading-relaxed">
                            Guarda la especie, el peso y el tamaño de cada
                            captura y revisa tu histórico.
                        </p>
                    </li>
                </ul>
            </section>

            <section className="flex flex-col gap-8 mt-2">
                <h2 className="text-3xl font-bold text-cabecera">Planes</h2>

                <ul className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <li className="border border-cabecera/20 rounded-xl p-6 bg-white/60 flex flex-col justify-between shadow-sm">
                        <div>
                            <h3 className="text-xl font-bold mb-2 text-cabecera">Gratuito</h3>
                            <p className="text-3xl font-bold mb-4 text-cabecera">0 €</p>
                        </div>
                        <ul className="text-sm text-borde-oscuro/80 flex flex-col gap-3 mt-2">
                            <li className="flex items-center gap-2">
                                <Check className="w-4 h-4 text-cabecera/60 shrink-0" strokeWidth={2.5} />
                                Hasta 10 puntos de pesca
                            </li>
                            <li className="flex items-center gap-2">
                                <Check className="w-4 h-4 text-cabecera/60 shrink-0" strokeWidth={2.5} />
                                3 fotografías por punto
                            </li>
                            <li className="flex items-center gap-2">
                                <Check className="w-4 h-4 text-cabecera/60 shrink-0" strokeWidth={2.5} />
                                Previsión a 48 horas
                            </li>
                            <li className="flex items-center gap-2">
                                <Check className="w-4 h-4 text-cabecera/60 shrink-0" strokeWidth={2.5} />
                                Con publicidad
                            </li>
                        </ul>
                    </li>

                    <li className="border border-cabecera/20 rounded-xl p-6 bg-white/60 flex flex-col justify-between shadow-sm">
                        <div>
                            <h3 className="text-xl font-bold mb-2 text-cabecera">Premium mensual</h3>
                            <p className="text-3xl font-bold mb-4 text-cabecera">
                                4,99 € <span className="text-sm font-normal text-borde-oscuro/70">/ mes</span>
                            </p>
                        </div>
                        <ul className="text-sm text-borde-oscuro/80 flex flex-col gap-3 mt-2">
                            <li className="flex items-center gap-2">
                                <Check className="w-4 h-4 text-punto-seleccionado shrink-0" strokeWidth={3} />
                                Puntos y fotos ilimitados
                            </li>
                            <li className="flex items-center gap-2">
                                <Check className="w-4 h-4 text-punto-seleccionado shrink-0" strokeWidth={3} />
                                Previsión a 7 días
                            </li>
                            <li className="flex items-center gap-2">
                                <Check className="w-4 h-4 text-punto-seleccionado shrink-0" strokeWidth={3} />
                                Sin publicidad
                            </li>
                            <li className="flex items-center gap-2">
                                <Check className="w-4 h-4 text-punto-seleccionado shrink-0" strokeWidth={3} />
                                Soporte prioritario
                            </li>
                        </ul>
                    </li>

                    <li className="border-2 border-punto-seleccionado rounded-xl p-6 bg-white/90 flex flex-col justify-between relative shadow-md">
                        <span className="absolute -top-3 right-6 bg-punto-seleccionado text-blanco text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
                            <Store className="w-3 h-3" strokeWidth={3} /> 
                            Mejor precio
                        </span>
                        <div>
                            <h3 className="text-xl font-bold mb-2 text-cabecera">Premium anual</h3>
                            <p className="text-3xl font-bold mb-4 text-cabecera">
                                39,99 € <span className="text-sm font-normal text-borde-oscuro/70">/ año</span>
                            </p>
                        </div>
                        <ul className="text-sm text-borde-oscuro/80 flex flex-col gap-3 mt-2">
                            <li className="flex items-center gap-2 font-bold text-cabecera">
                                <Check className="w-4 h-4 text-punto-seleccionado shrink-0" strokeWidth={3} />
                                Todo lo del plan mensual
                            </li>
                            <li className="flex items-center gap-2 font-bold text-cabecera">
                                <Check className="w-4 h-4 text-punto-seleccionado shrink-0" strokeWidth={3} />
                                Ahorras un 33 %
                            </li>
                        </ul>
                    </li>
                </ul>
            </section>

            <section className="border border-cabecera/20 rounded-xl p-8 bg-white/60 flex flex-col md:flex-row justify-between items-center gap-6 mb-8 shadow-sm">
                <div className="flex items-center gap-6">
                    <div className="hidden md:flex bg-cabecera/10 w-16 h-16 rounded-full items-center justify-center text-cabecera shrink-0">
                        <Store className="w-8 h-8" strokeWidth={2} />
                    </div>
                    <div className="flex flex-col gap-2 max-w-xl">
                        <h3 className="text-2xl font-bold text-cabecera">
                            ¿Tienes una tienda de pesca o un negocio náutico?
                        </h3>
                        <p className="text-sm text-borde-oscuro/80">
                            Aparece en el mapa de los pescadores de tu zona. Paquete
                            Básico desde 30 € al mes y paquete Destacado por 100 €
                            al mes.
                        </p>
                    </div>
                </div>
                <Button
                    href="/negocios/registro"
                    variante="secondary"
                    texto="Registrar mi negocio"
                />
            </section>
        </>
    );
}