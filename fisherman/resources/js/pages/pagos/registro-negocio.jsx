import React from "react";
import { Head, Link, useForm } from "@inertiajs/react";
import Button from "@/components/comunes/Button";
import { Store, LoaderCircle, Check } from "lucide-react";

export default function RegistroNegocio() {
    const { data, setData, post, processing, errors } = useForm({
        nombre_negocio: "",
        propietario: "",
        email: "",
        telefono: "",
        tipo_paquete: "basico",
        descripcion: "",
    });

    const submit = (e) => {
        e.preventDefault();
        post("/negocios/registro");
    };

    return (
        <>
            <Head title="Registrar Negocio" />

            <section className="flex flex-col items-center justify-center w-full max-w-xl mx-auto my-6 border border-cabecera/20 rounded-xl p-6 sm:p-8 bg-white/60 shadow-sm gap-6">
                    
                    <section className="text-center flex flex-col items-center gap-2">
                        <div className="bg-cabecera/10 w-12 h-12 rounded-full flex items-center justify-center text-cabecera mb-1">
                            <Store className="w-6 h-6" strokeWidth={2} />
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-cabecera">
                            Registra tu negocio
                        </h1>
                        <p className="text-sm text-borde-oscuro/80 leading-relaxed max-w-md">
                            Aparece de forma directa en el mapa de los pescadores de tu zona y haz crecer tus ventas locales.
                        </p>
                    </section>

                    <form onSubmit={submit} className="flex flex-col gap-5">
                        <fieldset className="flex flex-col gap-4 border-none p-0 m-0">
                            <legend className="sr-only">Datos del establecimiento</legend>

                            <label className="flex flex-col gap-1.5 text-cabecera font-bold text-sm text-left">
                                Nombre del establecimiento
                                <input
                                    type="text"
                                    value={data.nombre_negocio}
                                    onChange={(e) => setData("nombre_negocio", e.target.value)}
                                    placeholder="Pesca Sport Galicia"
                                    className="border border-cabecera/20 rounded-lg p-3 text-sm bg-white/90 focus:outline-none focus:border-cabecera focus:ring-1 focus:ring-cabecera font-normal text-borde-oscuro"
                                    required
                                />
                                {errors.nombre_negocio && <span className="text-red-600 text-xs font-normal mt-1">{errors.nombre_negocio}</span>}
                            </label>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <label className="flex flex-col gap-1.5 text-cabecera font-bold text-sm text-left">
                                    Persona de contacto
                                    <input
                                        type="text"
                                        value={data.propietario}
                                        onChange={(e) => setData("propietario", e.target.value)}
                                        placeholder="Miguel Suárez"
                                        className="border border-cabecera/20 rounded-lg p-3 text-sm bg-white/90 focus:outline-none focus:border-cabecera focus:ring-1 focus:ring-cabecera font-normal text-borde-oscuro"
                                        required
                                    />
                                    {errors.propietario && <span className="text-red-600 text-xs font-normal mt-1">{errors.propietario}</span>}
                                </label>

                                <label className="flex flex-col gap-1.5 text-cabecera font-bold text-sm text-left">
                                    Teléfono de contacto
                                    <input
                                        type="tel"
                                        value={data.telefono}
                                        onChange={(e) => setData("telefono", e.target.value)}
                                        placeholder="600 000 000"
                                        className="border border-cabecera/20 rounded-lg p-3 text-sm bg-white/90 focus:outline-none focus:border-cabecera focus:ring-1 focus:ring-cabecera font-normal text-borde-oscuro"
                                        required
                                    />
                                    {errors.telefono && <span className="text-red-600 text-xs font-normal mt-1">{errors.telefono}</span>}
                                </label>
                            </div>

                            {/* Correo Electrónico */}
                            <label className="flex flex-col gap-1.5 text-cabecera font-bold text-sm text-left">
                                Correo electrónico comercial
                                <input
                                    type="email"
                                    value={data.email}
                                    onChange={(e) => setData("email", e.target.value)}
                                    placeholder="tienda@pesca.com"
                                    className="border border-cabecera/20 rounded-lg p-3 text-sm bg-white/90 focus:outline-none focus:border-cabecera focus:ring-1 focus:ring-cabecera font-normal text-borde-oscuro"
                                    required
                                />
                                {errors.email && <span className="text-red-600 text-xs font-normal mt-1">{errors.email}</span>}
                            </label>

                            {/* Selección de Paquete */}
                            <label className="flex flex-col gap-1.5 text-cabecera font-bold text-sm text-left">
                                Selecciona el tipo de paquete publicitario
                                <select
                                    value={data.tipo_paquete}
                                    onChange={(e) => setData("tipo_paquete", e.target.value)}
                                    className="border border-cabecera/20 rounded-lg p-3 text-sm bg-white/90 focus:outline-none focus:border-cabecera focus:ring-1 focus:ring-cabecera font-normal text-borde-oscuro"
                                >
                                    <option value="basico">Paquete Básico (30 € / mes)</option>
                                    <option value="destacado">Paquete Destacado (100 € / mes)</option>
                                </select>
                            </label>

                            {/* Breve descripción del negocio */}
                            <label className="flex flex-col gap-1.5 text-cabecera font-bold text-sm text-left">
                                Breve descripción o servicios ofrecidos
                                <textarea
                                    value={data.descripcion}
                                    onChange={(e) => setData("descripcion", e.target.value)}
                                    placeholder="Venta de cebos vivos, cañas, material náutico, reparaciones..."
                                    rows={3}
                                    className="border border-cabecera/20 rounded-lg p-3 text-sm bg-white/90 focus:outline-none focus:border-cabecera focus:ring-1 focus:ring-cabecera font-normal text-borde-oscuro resize-none"
                                />
                                {errors.descripcion && <span className="text-red-600 text-xs font-normal mt-1">{errors.descripcion}</span>}
                            </label>
                        </fieldset>

                        <div className="flex w-full mt-2">
                            <Button
                                type="submit"
                                disabled={processing}
                                variante="primary"
                                className="w-full font-bold py-3 flex justify-center items-center gap-2"
                            >
                                {processing && <LoaderCircle className="h-4 w-4 animate-spin" />}
                                {processing ? "Enviando solicitud..." : "Solicitar registro de negocio"}
                            </Button>
                        </div>

                        <div className="flex flex-col items-center mt-2 pt-3 border-t border-cabecera/10">
                            <Link
                                href="/"
                                className="text-cabecera hover:text-punto-seleccionado font-bold text-sm transition-colors"
                            >
                                Volver a la página principal
                            </Link>
                        </div>
                    </form>
            </section>
        </>
    );
}