import { toast } from 'sonner';

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const NOMBRE_REGEX = /^[a-zA-ZÀ-ÿ0-9\s\-'.]{2,60}$/;

/**
 * Crea un validador de campo con el formato { error, statusText }.
 */
export function crearValidador(comprobacion, mensajeError) {
    return (valor, data) => ({
        error: !comprobacion(valor, data),
        statusText: mensajeError,
    });
}

export const comprobarEmail = crearValidador((valor) => EMAIL_REGEX.test(String(valor ?? '').trim()), 'Introduce un correo electrónico válido.',);

export const comprobarNombre = crearValidador((valor) => NOMBRE_REGEX.test(String(valor ?? '').trim()), 'Nombre inválido (entre 2 y 60 caracteres).',);


export const comprobarRequerido = (mensaje) => crearValidador((valor) => String(valor ?? '').trim().length > 0, mensaje);

export const comprobarMinimo = (min, mensaje) => crearValidador((valor) => String(valor ?? '').length >= min, mensaje);


/**
 * Valida una lista de campos [{ name, fn }].
 */
export function validarFormulario(fields, data, clearErrors) {
    clearErrors?.();
    const errores = [];

    for (const field of fields) {
        const resultado = field.fn(data[field.name], data);
        if (resultado.error) {
            errores.push(resultado.statusText);
        }
    }

    if (errores.length > 0) {
        toast.error(errores[0]);
        return false;
    }

    return true;
}

/**
 * Muestra en un toast rojo el primer mensaje de error devuelto por Laravel.
 */
export function mostrarErroresServidor(errors) {
    const primerError = Object.values(errors ?? {}).find(Boolean);
    if (primerError) {
        toast.error(primerError);
    }
}
