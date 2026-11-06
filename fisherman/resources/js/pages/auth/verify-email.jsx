// Components
import React from "react";
import { Head, Link, useForm } from "@inertiajs/react";
import Button from "@/components/comunes/Button";
import { MailCheck, LoaderCircle } from "lucide-react";

export default function VerifyEmail({ status }) {
    const { post, processing } = useForm({});

    const submit = (e) => {
        e.preventDefault();
        post("/email/verification-notification");
    };

    return (
        <>
            <Head title="Verificar correo" />

            <section className="flex flex-col items-center justify-center w-full max-w-md mx-auto my-auto mt-20">
                <div className="border border-cabecera/20 rounded-xl p-6 sm:p-8 bg-white/60 shadow-sm w-full flex flex-col gap-6 text-center">
                    
                    <div className="flex flex-col items-center gap-3">
                        <div className="bg-cabecera/10 w-14 h-14 rounded-full flex items-center justify-center text-cabecera mb-1">
                            <MailCheck className="w-7 h-7" strokeWidth={2} />
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-cabecera">
                            Verifica tu correo
                        </h1>
                        <p className="text-sm text-borde-oscuro/80 leading-relaxed">
                            ¡Gracias por registrarte! Antes de empezar a usar Fisherman, por favor verifica tu dirección de correo electrónico haciendo clic en el enlace que te acabamos de enviar.
                        </p>
                    </div>

                    {status === 'verification-link-sent' && (
                        <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-sm font-medium text-green-600">
                            Se ha enviado un nuevo enlace de verificación a la dirección de correo que proporcionaste.
                        </div>
                    )}

                    <form onSubmit={submit} className="flex flex-col gap-4 w-full mt-2">
                        <Button
                            type="submit"
                            disabled={processing}
                            variante="primary"
                            className="w-full font-bold py-3 flex justify-center items-center gap-2"
                        >
                            {processing && <LoaderCircle className="h-4 w-4 animate-spin" />}
                            {processing ? "Enviando..." : "Reenviar correo de verificación"}
                        </Button>

                        <div className="flex flex-col items-center mt-2 pt-4 border-t border-cabecera/10">
                            <Link
                                href="/logout"
                                method="post"
                                as="button"
                                className="text-cabecera hover:text-alerta-borde font-bold text-sm transition-colors"
                            >
                                Cerrar Sesión
                            </Link>
                        </div>
                    </form>
                </div>
            </section>
        </>
    );
}