import { usePage } from '@inertiajs/react';
import React from 'react';

export default function Header() {
    
    const { auth } = usePage().props;
    const nombreUsuario = auth.user ? auth.user.name : 'Invitado';
    
    return (
        <header className="w-full bg-cabecera text-blanco px-4 sm:px-8 py-4 shadow-md">
            
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4 mb-4">
                <a href="/" className="text-xl sm:text-2xl font-bold tracking-wide hover:opacity-90 transition-opacity">
                    Fisherman
                </a>
                
                <button className="flex items-center border border-blanco/40 rounded-md px-3 py-1.5 gap-2 text-footer bg-blanco/5 hover:bg-principal-claro/20 transition-colors">
                    <svg className="w-5 h-5 text-blanco" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    <span className="font-medium">{nombreUsuario}</span>
                </button>
            </div>
            
            <nav className="max-w-7xl mx-auto">
                <ul className="flex gap-4 sm:gap-8 text-footer items-center overflow-x-auto py-1 scrollbar-none">
                    <li>
                        <a href="#mapa" className="bg-blanco text-cabecera px-4 py-1.5 rounded-md font-bold shadow-sm inline-block">
                            Mapa
                        </a>
                    </li>
                    <li><a href="#puntos" className="hover:text-principal-claro transition-colors whitespace-nowrap">Puntos</a></li>
                    <li><a href="#capturas" className="hover:text-principal-claro transition-colors whitespace-nowrap">Capturas</a></li>
                    <li><a href="#negocios" className="hover:text-principal-claro transition-colors whitespace-nowrap">Negocios</a></li>
                </ul>
            </nav>
        </header>
    );
}