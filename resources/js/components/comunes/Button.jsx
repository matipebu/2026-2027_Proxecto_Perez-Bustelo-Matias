import React from 'react';

export default function Button({ href, texto, variante = 'primary', className = ''})
{
    const clasesBase = "font-medium px-6 py-2.5 rounded-lg transition-colors inline-flex items-center justify-center text-center shadow-sm";
    
    const variantes = {
        primary: "bg-cabecera text-blanco hover:opacity-90",
        secondary: "border border-cabecera text-cabecera hover:bg-cabecera/10",
        accent: "bg-punto-seleccionado text-blanco hover:opacity-90"
    };

    const clases = `${clasesBase} ${variantes[variante] || variantes.primary} ${className}`;

    if (href) {
        return (
            <a href={href} className={clases}>
                {texto}
            </a>
        );
    }

    return (
        <button className={clases}>
            {texto}
        </button>
    );
}