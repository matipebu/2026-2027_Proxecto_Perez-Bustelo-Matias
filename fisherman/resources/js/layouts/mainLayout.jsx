import React from 'react';
import Header from '../components/comunes/Header';
import Footer from '../components/comunes/Footer';

export default function MainLayout({ children }) {
    return (
        <>
            <Header />
            <main className="max-w-7xl mx-auto justify-center flex-1 w-full px-4">
                <h1 className="absolute -top-[200vh]">Fisherman</h1>
                {children}
            </main>
            <Footer />
        </>
    );
}