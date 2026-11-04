import { Head, Link, useForm } from "@inertiajs/react";
import Button from "@/Components/comunes/Button";


export default function Register() {
    const { data, setData, post, processing, errors } = useForm({
        name: "",
        email: "",
        password: "",
        password_confirmation: "",
        tipo_cuenta: "pescador",
        terms: false,
    });

    const submit = (e) => {
        e.preventDefault();
        post("/register");
    };
    return (
        <section className="flex flex-col items-center justify-center w-full max-w-lg mx-auto py-8 px-4">
            <Head title="Crear cuenta" />

            <header className="mb-6 w-full text-left">
                <h1 className="text-3xl font-bold text-[#0b2434] mb-2 font-bricolage">
                    Crear cuenta
                </h1>
                <p className="text-[#0b2434]">
                    Regístrate para guardar tus puntos y tus capturas.
                </p>
            </header>

            <form onSubmit={submit} className="w-full flex flex-col gap-6">
                <fieldset className="flex flex-col gap-4 border-none p-0 m-0">
                    <legend className="sr-only">Datos de usuario</legend>

                    <label className="flex flex-col gap-1 text-[#0b2434] font-bold">
                        Nombre
                        <input
                            type="text"
                            name="name"
                            value={data.name}
                            onChange={(e) => setData("name", e.target.value)}
                            placeholder="Tu nombre"
                            className="border border-[#0b2434] p-3 text-base focus:outline-none focus:ring-2 focus:ring-[#0b2434]"
                            required
                        />
                        {errors.name && (
                            <span
                                role="alert"
                                className="text-red-600 text-sm font-normal"
                            >
                                {errors.name}
                            </span>
                        )}
                    </label>

                    <label className="flex flex-col gap-1 text-[#0b2434] font-bold">
                        Correo electrónico
                        <input
                            type="email"
                            name="email"
                            value={data.email}
                            onChange={(e) => setData("email", e.target.value)}
                            placeholder="nombre@correo.com"
                            className="border border-[#0b2434] p-3 text-base focus:outline-none focus:ring-2 focus:ring-[#0b2434]"
                            required
                        />
                        {errors.name && (
                            <span
                                role="alert"
                                className="text-red-600 text-sm font-normal"
                            >
                                {errors.name}
                            </span>
                        )}
                    </label>

                    <label className="flex flex-col gap-1 text-[#0b2434] font-bold">
                        Contraseña
                        <input
                            type="password"
                            name="password"
                            value={data.password}
                            onChange={(e) =>
                                setData("password", e.target.value)
                            }
                            placeholder="Mínimo 8 caracteres"
                            className="border border-[#0b2434] p-3 text-base focus:outline-none focus:ring-2 focus:ring-[#0b2434]"
                            required
                        />
                        {errors.name && (
                            <span
                                role="alert"
                                className="text-red-600 text-sm font-normal"
                            >
                                {errors.name}
                            </span>
                        )}
                    </label>

                    <label className="flex flex-col gap-1 text-[#0b2434] font-bold">
                        Repetir contraseña
                        <input
                            type="password"
                            name="password_confirmation"
                            value={data.password_confirmation}
                            onChange={(e) =>
                                setData("password_confirmation", e.target.value)
                            }
                            placeholder="Repite la contraseña"
                            className="border border-[#0b2434] p-3 text-base focus:outline-none focus:ring-2 focus:ring-[#0b2434]"
                            required
                        />
                    </label>
                </fieldset>

                <fieldset className="flex flex-col gap-2 border-none p-0 m-0">
                    <legend className="text-[#0b2434] font-bold mb-1">
                        Tipo de cuenta
                    </legend>
                    <label className="flex items-center gap-2 cursor-pointer text-[#0b2434]">
                        <input
                            type="radio"
                            name="tipo_cuenta"
                            value="pescador"
                            checked={data.tipo_cuenta === "pescador"}
                            onChange={(e) =>
                                setData("tipo_cuenta", e.target.value)
                            }
                            className="w-5 h-5 accent-[#0b2434]"
                        />
                        Pescador
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-[#0b2434]">
                        <input
                            type="radio"
                            name="tipo_cuenta"
                            value="negocio"
                            checked={data.tipo_cuenta === "negocio"}
                            onChange={(e) =>
                                setData("tipo_cuenta", e.target.value)
                            }
                            className="w-5 h-5 accent-[#0b2434]"
                        />
                        Negocio
                    </label>
                </fieldset>
                
                <label className="flex items-center gap-2 cursor-pointer text-[#0b2434] font-bold">
                    <input
                        type="checkbox"
                        name="terms"
                        checked={data.terms}
                        onChange={(e) => setData("terms", e.target.checked)}
                        className="w-6 h-6 accent-[#0b2434] border-[#0b2434]"
                        required
                    />
                    He leído y acepto la Política de privacidad
                </label>

                <Button
                    type="submit"
                    disabled={processing}
                    variante="primary"
                    className="w-full justify-center p-3 text-lg mt-2"
                >
                    Crear cuenta
                </Button>

                <nav className="text-center mt-2">
                    <Link
                        href="/login"
                        className="text-[#0b2434] hover:underline font-bold"
                    >
                        ¿Ya tienes cuenta? Inicia sesión
                    </Link>
                </nav>
            </form>
        </section>
    );
}
