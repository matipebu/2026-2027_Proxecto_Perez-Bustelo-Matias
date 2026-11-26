import React from 'react';
import Header from '../components/comunes/Header';
import Footer from '../components/comunes/Footer';
import { Toaster } from '@/components/ui/sonner';

export default function MainLayout({ children }) {
    return (
        <>
            <Header />
            <main className="max-w-7xl mx-auto justify-center flex-1 w-full px-4">
                {children}
            </main>
            <Footer />
            <Toaster richColors position="bottom-right" />
        </>
    );
}