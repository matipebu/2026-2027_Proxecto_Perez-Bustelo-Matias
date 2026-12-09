import React from "react";
import { Head, Link, useForm } from "@inertiajs/react";
import Button from "@/components/comunes/Button";
import { LoaderCircle, KeyRound } from "lucide-react";
import {
    comprobarEmail,
    mostrarErroresServidor,
    validarFormulario,
} from "@/lib/validacion";

interface ForgotPasswordProps {
    status?: string;
}

const forgotFields = [{ name: "email", fn: comprobarEmail }];

export default function ForgotPassword({ status }: ForgotPasswordProps) {
    const { data, setData, post, processing, clearErrors } = useForm({
        email: "",
    });

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        if (!validarFormulario(forgotFields, data, clearErrors)) return;
        post("/forgot-password", {
            onError: mostrarErroresServidor,
        });
    };

    return (
        <>
            <Head title="Recuperar contraseña" />

            <section className="flex flex-col items-center justify-center w-full max-w-md mx-auto my-auto border border-cabecera/20 rounded-xl p-6 sm:p-8 bg-white/60 shadow-sm gap-5">                    
                    <div className="bg-cabecera/10 w-12 h-12 rounded-full flex items-center justify-center text-cabecera mb-1">
                        <KeyRound className="w-6 h-6" strokeWidth={2} />
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-cabecera">
                        ¿Olvidaste tu contraseña?
                    </h1>
                    <p className="text-sm text-borde-oscuro/80 leading-relaxed">
                        Introduce tu correo electrónico y te enviaremos un enlace para restablecerla.
                    </p>

                {Boolean(status) && (
                    <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-center text-sm font-medium text-green-600">
                        {status}
                    </div>
                )}

                <form onSubmit={submit} noValidate className="flex flex-col gap-4 w-full">
                    <fieldset className="flex flex-col gap-3 border-none p-0 m-0">
                        <legend className="sr-only">Formulario de recuperación de contraseña</legend>

                        <label className="flex flex-col gap-1.5 text-cabecera font-bold text-sm text-left">
                            Correo electrónico
                            <input
                                type="email"
                                name="email"
                                value={data.email}
                                onChange={(evt) => setData("email", evt.target.value)}
                                placeholder="nombre@correo.com"
                                className="border border-cabecera/20 rounded-lg p-3 text-sm bg-white/90 focus:outline-none focus:border-cabecera focus:ring-1 focus:ring-cabecera font-normal text-borde-oscuro"
                                autoComplete="off"
                                autoFocus
                                required
                            />
                        </label>
                    </fieldset>

                        <Button
                            type="submit"
                            disabled={processing}
                            variante="primary"
                            texto={processing ? "Enviando..." : "Enviar enlace de recuperación"}
                            className="w-full font-bold py-3 flex justify-center items-center gap-2"
                        >
                            {processing && <LoaderCircle className="h-4 w-4 animate-spin" />}
                        </Button>

                    <div className="flex flex-col items-center mt-2 pt-3 border-t border-cabecera/10">
                        <Link
                            href="/login"
                            className="text-cabecera hover:text-punto-seleccionado font-bold text-sm transition-colors"
                        >
                            Volver a Inicio sesión
                        </Link>
                    </div>
                </form>
            </section>
        </>
    );
}