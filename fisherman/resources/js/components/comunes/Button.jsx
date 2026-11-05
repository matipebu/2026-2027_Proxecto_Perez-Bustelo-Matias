import { Link } from '@inertiajs/react';

export default function Button({ href = null, variante = 'primary', texto, className = '', children, ...props }) {
    
    let clasesBase = "px-4 py-2 rounded shadow-sm transition-colors flex justify-center items-center cursor-pointer ";
    
    if (variante === 'primary') {
        clasesBase += "bg-cabecera text-blanco hover:opacity-90 ";
    } else if (variante === 'secondary') {
        clasesBase += "bg-white text-cabecera border border-cabecera hover:opacity-80 ";
    }

    if (href) {
        return (
            <Link 
                href={href} 
                className={`${clasesBase} ${className}`} 
                {...props}
            >
                {texto || children}
            </Link>
        );
    }

    return (
        <button 
            className={`${clasesBase} ${className}`} 
            {...props}
        >
            {texto || children}
        </button>
    );
}