import React from 'react';
import Header from '../components/comunes/Header';
import Footer from '../components/comunes/Footer';
import { Toaster } from '@/components/ui/sonner';

export default function MapaLayout({ children }) {
    return (
        <div className="flex flex-col h-dvh w-full bg-fondo m-0 p-0 overflow-hidden">
            
            <Header />
            
            <main className="flex-1 w-full m-0 p-0 flex flex-col md:flex-row min-h-0 overflow-y-auto md:overflow-hidden">
                {children}
            </main>
            
            <Footer />
            <Toaster richColors position="bottom-right" />
        </div>
    );
}