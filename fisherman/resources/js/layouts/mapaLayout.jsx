import React from 'react';
import Header from '../components/comunes/Header';
import Footer from '../components/comunes/Footer';

export default function MapaLayout({ children }) {
    return (
        /* h-[100dvh] es vital en móviles para evitar bugs con la barra de navegación del navegador */
        <section className="flex flex-col h-dvh w-full bg-fondo m-0 p-0 overflow-hidden">
            
            {/* shrink-0 prohíbe terminantemente que el Header y el Footer se estiren o encojan */}
            <div className="shrink-0 w-full"><Header /></div>
            
            {/* overflow-y-auto en móvil permite hacer scroll hacia abajo, en PC (md:overflow-hidden) lo bloquea */}
            <main className="flex-1 w-full m-0 p-0 flex flex-col min-h-0 overflow-y-auto md:overflow-hidden">
                {children}
            </main>
            
            <div className="shrink-0 w-full"><Footer /></div>
        </section>
    );
}