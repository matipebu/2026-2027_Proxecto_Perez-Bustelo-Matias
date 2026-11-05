import { Head, Link, useForm } from '@inertiajs/react';
import Button from '@/Components/comunes/Button';

export default function Login({ status }) {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('login'));
    };

    return (
        <section className="flex flex-col items-center justify-center w-full max-w-lg mx-auto py-8 px-4">
            <Head title="Iniciar sesión" />

            <header className="mb-6 w-full text-left">
                <h1 className="text-3xl font-bold text-[#0b2434] mb-2 font-bricolage">Inicia Sesión</h1>
                {status ? (
                    <p className="text-green-600 font-bold">{status}</p>
                ) : (
                    <p className="text-[#0b2434]">Para guardar un punto, capturas y consultar predicciones, inicia sesión.</p>
                )}
            </header>

            <form onSubmit={submit} className="w-full flex flex-col gap-6">
                <fieldset className="flex flex-col gap-4 border-none p-0 m-0">
                    <legend className="sr-only">Credenciales de acceso</legend>

                    <label className="flex flex-col gap-1 text-[#0b2434] font-bold">
                        Correo electrónico
                        <input
                            type="email"
                            name="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            placeholder="nombre@correo.com"
                            className="border border-[#0b2434] p-3 text-base focus:outline-none focus:ring-2 focus:ring-[#0b2434]"
                            required
                        />
                        {errors.email && <span className="text-red-600 text-sm font-normal">{errors.email}</span>}
                    </label>

                    <label className="flex flex-col gap-1 text-[#0b2434] font-bold">
                        Contraseña
                        <input
                            type="password"
                            name="password"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            placeholder="Tu contraseña"
                            className="border border-[#0b2434] p-3 text-base focus:outline-none focus:ring-2 focus:ring-[#0b2434]"
                            required
                        />
                        {errors.password && <span className="text-red-600 text-sm font-normal">{errors.password}</span>}
                    </label>
                </fieldset>

                <label className="flex items-center gap-2 cursor-pointer text-[#0b2434] font-bold">
                    <input
                        type="checkbox"
                        name="remember"
                        checked={data.remember}
                        onChange={(e) => setData('remember', e.target.checked)}
                        className="w-5 h-5 accent-[#0b2434] border-[#0b2434]"
                    />
                    Recuérdame
                </label>

                <Button type="submit" disabled={processing} variante="primary" className="w-full justify-center p-3 text-lg mt-2">
                    Iniciar sesión
                </Button>

                <section className="flex flex-col items-center gap-3 mt-2">
                    <Link href={route('password.request')} className="text-[#0b2434] hover:underline text-sm">
                        ¿Olvidaste tu contraseña?
                    </Link>
                    <Link href={route('register')} className="text-[#0b2434] hover:underline font-bold">
                        ¿No tienes cuenta? Regístrate
                    </Link>
                </section>
            </form>
        </section>
    );
}