import { Head, Link, useForm } from "@inertiajs/react";
import Button from "@/components/comunes/Button";
import {comprobarEmail,comprobarMinimo,comprobarNombre,crearValidador,mostrarErroresServidor,validarFormulario} from "@/lib/validacion";

const registerFields = [
    { name: "name", fn: comprobarNombre },
    { name: "email", fn: comprobarEmail },
    {name: "password",fn: comprobarMinimo(8, "La contraseña debe tener al menos 8 caracteres.")},

    {name: "password_confirmation",
    fn: crearValidador(
            (valor, data) => valor === data.password && valor.length > 0,
            "Las contraseñas no coinciden.",
        ),
    },
    
    {
        name: "terms",
        fn: crearValidador(
            (valor) => Boolean(valor),
            "Debes aceptar la Política de Privacidad y el Aviso Legal.",
        ),
    },
];

export default function Register() {
    const { data, setData, post, processing, clearErrors } = useForm({
            name: "",
            email: "",
            password: "",
            password_confirmation: "",
            tipo_cuenta: "pescador",
            terms: false,
        });

    const submit = (e) => {
        e.preventDefault();
        if (!validarFormulario(registerFields, data, clearErrors)) {
            return;
        }
        post("/register", {
            onError: (errs) => mostrarErroresServidor(errs),
        });
    };

    return (
        <>
            <Head title="Crear cuenta" />

            <section className="flex flex-col items-center justify-center w-full max-w-md mx-auto border border-cabecera/20 rounded-xl p-6 sm:p-8 bg-white/60 shadow-sm">
                    <div className="text-center flex flex-col gap-1">
                        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-cabecera">
                            Crear cuenta
                        </h1>
                        <p className="text-sm text-borde-oscuro/80 leading-relaxed">
                            Regístrate para guardar tus puntos y tus capturas.
                        </p>
                    </div>

                    <form onSubmit={submit} noValidate className="flex flex-col gap-3 w-full">
                        <fieldset className="flex flex-col gap-3 border-none p-0 m-0">
                            <legend className="sr-only">Datos de usuario</legend>

                            <label className="flex flex-col gap-1 text-cabecera font-bold text-sm">
                                Nombre
                                <input
                                    type="text"
                                    name="name"
                                    value={data.name}
                                    onChange={(e) => setData("name", e.target.value)}
                                    placeholder="Matías Pérez"
                                    className="border border-cabecera/20 rounded-lg p-2 text-sm bg-white/90 focus:outline-none focus:border-cabecera focus:ring-1 focus:ring-cabecera font-normal text-borde-oscuro"
                                    required
                                />
                            </label>

                            <label className="flex flex-col gap-1 text-cabecera font-bold text-sm">
                                Correo electrónico
                                <input
                                    type="email"
                                    name="email"
                                    value={data.email}
                                    onChange={(e) => setData("email", e.target.value)}
                                    placeholder="matias@fisherman.com"
                                    className="border border-cabecera/20 rounded-lg p-2 text-sm bg-white/90 focus:outline-none focus:border-cabecera focus:ring-1 focus:ring-cabecera font-normal text-borde-oscuro"
                                    required
                                />
                            </label>

                            <label className="flex flex-col gap-1 text-cabecera font-bold text-sm">
                                Contraseña
                                <input
                                    type="password"
                                    name="password"
                                    value={data.password}
                                    onChange={(e) => setData("password", e.target.value)}
                                    placeholder="Mínimo 8 caracteres"
                                    className="border border-cabecera/20 rounded-lg p-2 text-sm bg-white/90 focus:outline-none focus:border-cabecera focus:ring-1 focus:ring-cabecera font-normal text-borde-oscuro"
                                    required
                                />
                            </label>

                            <label className="flex flex-col gap-1 text-cabecera font-bold text-sm">
                                Repetir contraseña
                                <input
                                    type="password"
                                    name="password_confirmation"
                                    value={data.password_confirmation}
                                    onChange={(e) => setData("password_confirmation", e.target.value)}
                                    placeholder="Repite la contraseña"
                                    className="border border-cabecera/20 rounded-lg p-2 text-sm bg-white/90 focus:outline-none focus:border-cabecera focus:ring-1 focus:ring-cabecera font-normal text-borde-oscuro"
                                    required
                                />
                            </label>
                        </fieldset>

                        <fieldset className="flex items-center gap-4 border-none p-0 m-0 mt-1">
                            <legend className="sr-only">Tipo de cuenta</legend>
                            <span className="text-cabecera font-bold text-sm mr-2">Tipo:</span>
                            <label className="flex items-center gap-1.5 cursor-pointer text-cabecera text-sm">
                                <input
                                    type="radio"
                                    name="tipo_cuenta"
                                    value="pescador"
                                    checked={data.tipo_cuenta === "pescador"}
                                    onChange={(e) => setData("tipo_cuenta", e.target.value)}
                                    className="w-4 h-4 accent-cabecera border-cabecera/20"
                                />
                                Pescador
                            </label>
                            <label className="flex items-center gap-1.5 cursor-pointer text-cabecera text-sm">
                                <input
                                    type="radio"
                                    name="tipo_cuenta"
                                    value="negocio"
                                    checked={data.tipo_cuenta === "negocio"}
                                    onChange={(e) => setData("tipo_cuenta", e.target.value)}
                                    className="w-4 h-4 accent-cabecera border-cabecera/20"
                                />
                                Negocio
                            </label>
                        </fieldset>

                        <label className="flex items-center gap-2 cursor-pointer text-cabecera font-bold text-xs mt-1">
                            <input
                                type="checkbox"
                                name="terms"
                                checked={data.terms}
                                onChange={(e) => setData("terms", e.target.checked)}
                                className="w-4 h-4 accent-cabecera border-cabecera/20 rounded shrink-0"
                                required
                            />
                            <span>He leído y acepto la Política de privacidad</span>
                        </label>

                        <Button
                            type="submit"
                            disabled={processing}
                            variante="primary"
                            texto="Crear cuenta"
                            className="w-full flex justify-center py-2.5"
                        />

                        <div className="flex flex-col items-center mt-1 pt-3 border-t border-cabecera/10">
                            <Link
                                href="/login"
                                className="text-cabecera hover:text-punto-seleccionado font-bold text-sm transition-colors"
                            >
                                ¿Ya tienes cuenta? Inicia sesión
                            </Link>
                        </div>
                    </form>
            </section>
        </>
    );
}