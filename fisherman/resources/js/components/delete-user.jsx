import { Form } from '@inertiajs/react';
import { useRef } from 'react';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import Button from '@/components/comunes/Button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Trash2, AlertTriangle, LoaderCircle } from 'lucide-react';

export default function DeleteUser() {
    const passwordInput = useRef(null);

    return (
        <section className="flex flex-col w-full gap-6">
            
            <header className="flex flex-col gap-2 border-b border-red-200/50 pb-4">
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-red-600 flex items-center gap-3">
                    <Trash2 className="w-6 h-6" />
                    Eliminar cuenta
                </h2>
                <p className="text-sm text-borde-oscuro/80">
                    Elimina tu cuenta y todos sus recursos de forma permanente.
                </p>
            </header>

            <article className="flex flex-col gap-1 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700 shadow-sm">
                <span className="font-bold flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" /> Advertencia
                </span>
                <p className="text-sm">
                    Por favor, procede con precaución. Esta acción no se puede deshacer.
                </p>
            </article>

            <Dialog>
                <DialogTrigger asChild>
                    <button 
                        className="self-start bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 px-6 rounded-lg transition-colors shadow-sm"
                        data-test="delete-user-button"
                    >
                        Eliminar cuenta
                    </button>
                </DialogTrigger>
                
                <DialogContent className="flex flex-col gap-4">
                    <DialogTitle className="text-xl font-bold text-cabecera">
                        ¿Estás seguro de que quieres eliminar tu cuenta?
                    </DialogTitle>
                    <DialogDescription className="text-sm text-borde-oscuro/80">
                        Una vez que tu cuenta sea eliminada, todos sus datos y recursos se borrarán permanentemente. Por favor, introduce tu contraseña para confirmar.
                    </DialogDescription>

                    <Form
                        {...ProfileController.destroy.form()}
                        options={{ preserveScroll: true }}
                        onError={() => passwordInput.current?.focus()}
                        resetOnSuccess
                        className="flex flex-col gap-4 w-full mt-2"
                    >
                        {({ resetAndClearErrors, processing, errors }) => (
                            <>
                                <Label htmlFor="password" className="text-cabecera font-semibold">
                                    Contraseña
                                </Label>
                                <PasswordInput
                                    id="password"
                                    name="password"
                                    ref={passwordInput}
                                    placeholder="Tu contraseña actual"
                                    autoComplete="current-password"
                                    className="border-cabecera/20 focus:border-red-500 focus:ring-red-500/20"
                                />
                                <InputError message={errors.password} />

                                <DialogFooter className="flex flex-row items-center justify-end gap-3 mt-4">
                                    <DialogClose asChild>
                                        <button
                                            type="button"
                                            onClick={() => resetAndClearErrors()}
                                            className="px-4 py-2 font-bold text-borde-oscuro hover:text-cabecera transition-colors"
                                        >
                                            Cancelar
                                        </button>
                                    </DialogClose>

                                    <Button
                                        type="submit"
                                        disabled={processing}
                                        className="bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 px-6 flex justify-center items-center gap-2 rounded-lg transition-colors shadow-sm"
                                        texto={processing ? "Eliminando..." : "Eliminar cuenta"}
                                        data-test="confirm-delete-user-button"
                                    >
                                        {processing && <LoaderCircle className="h-4 w-4 animate-spin" />}
                                    </Button>
                                </DialogFooter>
                            </>
                        )}
                    </Form>
                </DialogContent>
            </Dialog>
            
        </section>
    );
}