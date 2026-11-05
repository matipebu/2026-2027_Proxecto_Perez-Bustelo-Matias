import React from 'react';
import Header from '../components/comunes/Header';
import Footer from '../components/comunes/Footer';

export default function MainLayout({ children }) {
    return (
        <>
            <Header />
            <main className="max-w-7xl mx-auto px-4 justify-center ">
                {children}
            </main>
            <Footer />
        </>
    );
}