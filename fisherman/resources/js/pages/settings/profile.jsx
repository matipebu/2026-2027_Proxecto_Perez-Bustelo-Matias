import React from 'react';
import { Form, Head, usePage, Link } from '@inertiajs/react';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import DeleteUser from '@/components/delete-user';
import InputError from '@/components/input-error';
import Button from '@/components/comunes/Button'; 
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { edit } from '@/routes/profile';
import { send } from '@/routes/verification';
import { User, Mail, ShieldCheck } from 'lucide-react';

export default function Profile({ mustVerifyEmail, status }) {
    const { auth } = usePage().props;

    return (
        <>
            <Head title="Ajustes de Perfil" />

            <section className="flex flex-col items-center justify-center w-full max-w-2xl mx-auto mt-10 mb-20 px-4 border border-cabecera/20 rounded-xl p-6 sm:p-10 bg-white/60 shadow-sm gap-8">
                
                    <div className="flex flex-col gap-2 border-b border-cabecera/10 pb-6">
                        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-cabecera flex items-center gap-3">
                            <ShieldCheck className="w-8 h-8 text-cabecera/80" />
                            Ajustes de Perfil
                        </h1>
                        
                        <p className="text-sm text-borde-oscuro/80">
                            Actualiza la información de tu cuenta y tu dirección de correo electrónico.
                        </p>
                    </div>

                    <Form
                        {...ProfileController.update.form()}
                        options={{
                            preserveScroll: true,
                        }}
                        className="space-y-6 w-full"
                    >
                        {({ processing, errors }) => (
                            <>
                                <div className="grid gap-2">
                                    <Label htmlFor="name" className="text-cabecera font-semibold flex items-center gap-2">
                                        <User className="w-4 h-4" /> Nombre
                                    </Label>
                                    <Input
                                        id="name"
                                        className="mt-1 block w-full border-cabecera/20 focus:border-cabecera focus:ring-cabecera/20"
                                        defaultValue={auth.user.name}
                                        name="name"
                                        required
                                        autoComplete="name"
                                        placeholder="Tu nombre completo"
                                    />
                                    <InputError className="mt-2" message={errors.name} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="email" className="text-cabecera font-semibold flex items-center gap-2">
                                        <Mail className="w-4 h-4" /> Correo electrónico
                                    </Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        className="mt-1 block w-full border-cabecera/20 focus:border-cabecera focus:ring-cabecera/20"
                                        defaultValue={auth.user.email}
                                        name="email"
                                        required
                                        autoComplete="username"
                                        placeholder="tucorreo@ejemplo.com"
                                    />
                                    <InputError className="mt-2" message={errors.email} />
                                </div>

                                {mustVerifyEmail && auth.user.email_verified_at === null && (
                                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mt-2">
                                        <p className="text-sm text-amber-800">
                                            Tu dirección de correo electrónico no está verificada.{' '}
                                            <Link
                                                href={send()}
                                                as="button"
                                                className="font-bold underline decoration-amber-300 underline-offset-4 transition-colors hover:text-amber-900"
                                            >
                                                Haz clic aquí para reenviar el correo de verificación.
                                            </Link>
                                        </p>

                                        {status === 'verification-link-sent' && (
                                            <div className="mt-3 text-sm font-bold text-green-600 bg-green-50 p-2 rounded border border-green-200">
                                                Se ha enviado un nuevo enlace de verificación a tu correo.
                                            </div>
                                        )}
                                    </div>
                                )}

                                <div className="flex items-center justify-end pt-4">
                                    <Button
                                        type="submit"
                                        disabled={processing}
                                        variante="primary"
                                        className="w-full sm:w-auto px-8"
                                        texto={processing ? 'Guardando...' : 'Guardar cambios'}
                                    />
                                </div>
                            </>
                        )}
                    </Form>

                {/* Sección de Eliminar Cuenta */}
                <section className="w-full mt-8 border border-red-200 rounded-xl p-6 sm:p-10 bg-white/60 shadow-sm">
                    <DeleteUser />
                </section>

            </section>
        </>
    );
}

Profile.layout = {
    breadcrumbs: [
        {
            title: 'Ajustes de Perfil',
            href: edit(),
        },
    ],
};