import React, { useRef } from 'react';
import { Form, Head } from '@inertiajs/react';
import SecurityController from '@/actions/App/Http/Controllers/Settings/SecurityController';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import Button from '@/components/comunes/Button';
import { Label } from '@/components/ui/label';
import { edit } from '@/routes/security';
import ManagePasskeys from '@/components/manage-passkeys';
import ManageTwoFactor from '@/components/manage-two-factor';
import { KeyRound, LoaderCircle } from 'lucide-react';

export default function Security(props) {
    const passwordInput = useRef(null);
    const currentPasswordInput = useRef(null);

    return (
        <>
            <Head title="Ajustes de Seguridad" />

            <main className="flex flex-col items-center justify-center w-full max-w-2xl mx-auto mt-10 mb-20 px-4 gap-8">
                
                <section className="border border-cabecera/20 rounded-xl p-6 sm:p-10 bg-white/60 shadow-sm w-full flex flex-col gap-5">
                    
                    <header className="flex flex-col gap-2 border-b border-cabecera/10 pb-4">
                        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-cabecera flex items-center gap-3">
                            <KeyRound className="w-6 h-6 text-cabecera/80" />
                            Actualizar contraseña
                        </h2>
                        <p className="text-sm text-borde-oscuro/80">
                            Asegúrate de usar una contraseña larga y aleatoria para mantener tu cuenta segura.
                        </p>
                    </header>

                    <Form
                        {...SecurityController.update.form()}
                        options={{ preserveScroll: true }}
                        resetOnError={['password', 'password_confirmation', 'current_password']}
                        resetOnSuccess
                        onError={(errors) => {
                            if (errors.password) passwordInput.current?.focus();
                            if (errors.current_password) currentPasswordInput.current?.focus();
                        }}
                        className="flex flex-col gap-4 w-full mt-2"
                    >
                        {({ errors, processing }) => (
                            <>
                                <Label htmlFor="current_password" className="text-cabecera font-semibold">
                                    Contraseña actual
                                </Label>
                                <PasswordInput
                                    id="current_password"
                                    ref={currentPasswordInput}
                                    name="current_password"
                                    className="block w-full border-cabecera/20 focus:border-cabecera focus:ring-cabecera/20"
                                    autoComplete="current-password"
                                    placeholder="Tu contraseña actual"
                                />
                                <InputError message={errors.current_password} />

                                <Label htmlFor="password" className="text-cabecera font-semibold mt-2">
                                    Nueva contraseña
                                </Label>
                                <PasswordInput
                                    id="password"
                                    ref={passwordInput}
                                    name="password"
                                    className="block w-full border-cabecera/20 focus:border-cabecera focus:ring-cabecera/20"
                                    autoComplete="new-password"
                                    placeholder="Escribe la nueva contraseña"
                                    passwordrules={props.passwordRules}
                                />
                                <InputError message={errors.password} />

                                <Label htmlFor="password_confirmation" className="text-cabecera font-semibold mt-2">
                                    Confirmar contraseña
                                </Label>
                                <PasswordInput
                                    id="password_confirmation"
                                    name="password_confirmation"
                                    className="block w-full border-cabecera/20 focus:border-cabecera focus:ring-cabecera/20"
                                    autoComplete="new-password"
                                    placeholder="Repite la nueva contraseña"
                                    passwordrules={props.passwordRules}
                                />
                                <InputError message={errors.password_confirmation} />

                                <Button
                                    type="submit"
                                    disabled={processing}
                                    variante="primary"
                                    className="w-full sm:w-auto px-8 mt-4 self-end flex items-center justify-center gap-2"
                                    texto={processing ? 'Guardando...' : 'Guardar contraseña'}
                                >
                                    {processing && <LoaderCircle className="h-4 w-4 animate-spin" />}
                                </Button>
                            </>
                        )}
                    </Form>
                </section>
            </main>
        </>
    );
}

Security.layout = {
    breadcrumbs: [
        {
            title: 'Ajustes de Seguridad',
            href: edit(),
        },
    ],
};