import React from 'react';

export default function Footer() {
    return (
        <footer className="w-full bg-cabecera py-3 px-4 text-white flex justify-center items-center border-t border-blanco/10">
            <ul className="flex flex-col sm:flex-row items-center gap-4 sm:gap-8 text-footer">
                <li>
                    <a href="/aviso-legal" className="hover:text-principal-claro transition-colors underline underline-offset-4">
                        Aviso Legal
                    </a>
                </li>
                <li>
                    <a href="/privacidad" className="hover:text-principal-claro transition-colors underline underline-offset-4">
                        Política de Privacidad
                    </a>
                </li>
                <li>
                    <a href="/cookies" className="hover:text-principal-claro transition-colors underline underline-offset-4">
                        Política de cookies
                    </a>
                </li>
            </ul>
        </footer>
    );
}