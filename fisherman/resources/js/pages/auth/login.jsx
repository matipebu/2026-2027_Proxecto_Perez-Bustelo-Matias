import { Head, Link, useForm } from '@inertiajs/react';
import Button from '@/components/comunes/Button';

export default function Login({ status }) {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();
        post('/login');
    };

    return (
        <>
            <Head title="Iniciar sesión" />

            <section className="flex flex-col items-center justify-center w-full max-w-md mx-auto border border-cabecera/20 rounded-xl p-8 bg-white/60 shadow-sm gap-6">
                    <div className="text-center flex flex-col gap-2">
                        <h1 className="text-3xl font-bold text-cabecera">
                            Inicia Sesión
                        </h1>
                        {status ? (
                            <p className="text-green-600 font-bold text-sm">{status}</p>
                        ) : (
                            <p className="text-sm text-borde-oscuro/80 leading-relaxed">
                                Para guardar un punto, capturas y consultar predicciones, inicia sesión.
                            </p>
                        )}
                    </div>

                    <form onSubmit={submit} className="flex flex-col gap-5 w-full">
                        <fieldset className="flex flex-col gap-4 border-none p-0 m-0">
                            <legend className="sr-only">Credenciales de acceso</legend>

                            <label className="flex flex-col gap-1.5 text-cabecera font-bold text-sm">
                                Correo electrónico
                                <input
                                    type="email"
                                    name="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    placeholder="matias@fisherman.com"
                                    className="border border-cabecera/20 rounded-lg p-3 text-sm bg-white/90 focus:outline-none focus:border-cabecera focus:ring-1 focus:ring-cabecera font-normal text-borde-oscuro"
                                    required
                                />
                                {errors.email && <span className="text-alerta-borde text-xs font-normal">{errors.email}</span>}
                            </label>

                            <label className="flex flex-col gap-1.5 text-cabecera font-bold text-sm">
                                Contraseña
                                <input
                                    type="password"
                                    name="password"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    placeholder="Tu contraseña"
                                    className="border border-cabecera/20 rounded-lg p-3 text-sm bg-white/90 focus:outline-none focus:border-cabecera focus:ring-1 focus:ring-cabecera font-normal text-borde-oscuro"
                                    required
                                />
                                {errors.password && <span className="text-alerta-borde text-xs font-normal">{errors.password}</span>}
                            </label>
                        </fieldset>

                        <label className="flex items-center gap-2 cursor-pointer text-cabecera font-bold text-sm">
                            <input
                                type="checkbox"
                                name="remember"
                                checked={data.remember}
                                onChange={(e) => setData('remember', e.target.checked)}
                                className="w-4 h-4 accent-cabecera border-cabecera/20 rounded"
                            />
                            Recuérdame
                        </label>

                        <Button 
                            type="submit" 
                            disabled={processing} 
                            variante="primary" 
                            texto="Iniciar sesión"
                            className="w-full flex justify-center py-2.5"

                        />

                        <div className="flex flex-col items-center gap-3 mt-2 pt-4 border-t border-cabecera/10">
                            <Link href="/forgot-password" className="text-borde-oscuro/80 hover:text-cabecera hover:underline text-xs transition-colors">
                                ¿Olvidaste tu contraseña?
                            </Link>
                            <Link href="/register" className="text-cabecera hover:text-punto-seleccionado font-bold text-sm transition-colors">
                                ¿No tienes cuenta? Regístrate
                            </Link>
                        </div>
                    </form>
            </section>
        </>
    );
}