import React from 'react';
import { Form, Head } from '@inertiajs/react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import Button from '@/components/comunes/Button'; 
import { Label } from '@/components/ui/label';
import { store } from '@/routes/password/confirm';
import {
    index as confirmOptions,
    store as confirmStore,
} from '@/actions/Laravel/Passkeys/Http/Controllers/PasskeyConfirmationController';
import PasskeyVerify from '@/components/passkey-verify';
import { Lock, LoaderCircle } from 'lucide-react';

export default function ConfirmPassword() {
    return (
        <>
            <Head title="Confirmar contraseña" />

            <section className="flex flex-col items-center justify-center w-full max-w-md mx-auto my-auto mt-20 px-4 border border-cabecera/20 rounded-xl p-6 sm:p-10 bg-white/60 shadow-sm gap-6">
                    
                    <div className="bg-cabecera/10 w-14 h-14 rounded-full flex items-center justify-center text-cabecera mb-1">
                        <Lock className="w-7 h-7" strokeWidth={2} />
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-cabecera">
                        Área Segura
                    </h1>
                    <p className="text-sm text-borde-oscuro/80 leading-relaxed">
                        Por favor, confirma tu contraseña antes de continuar.
                    </p>

                    <Form {...store.form()} resetOnSuccess={['password']} className='w-full flex flex-col gap-4'>
                        {({ processing, errors }) => (
                            <>
                            <Label htmlFor="password" className="text-cabecera font-semibold">
                                Contraseña
                            </Label>
                            <PasswordInput
                                id="password"
                                name="password"
                                placeholder="Tu contraseña actual"
                                autoComplete="current-password"
                                autoFocus
                                className="border-cabecera/20 focus:border-cabecera focus:ring-cabecera/20"
                            />
                            <InputError message={errors.password} className="mt-1" />

                            <Button
                                type="submit"
                                disabled={processing}
                                variante="primary"
                                className="w-full font-bold py-3 flex justify-center items-center gap-2"
                                texto={processing ? "Confirmando..." : "Confirmar contraseña"}
                            >
                                {processing && <LoaderCircle className="h-4 w-4 animate-spin" />}
                            </Button>
                            </>
                        )}
                    </Form>
            </section>
        </>
    );
}

ConfirmPassword.layout = {
    title: 'Confirmar contraseña',
    description: 'Esta es un área segura de la aplicación. Por favor, confirma tu contraseña antes de continuar.',
};