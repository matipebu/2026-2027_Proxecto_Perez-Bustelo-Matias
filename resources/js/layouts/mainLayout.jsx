import React from 'react';
import Header from '../components/comunes/Header';
import Footer from '../components/comunes/Footer';

export default function MainLayout({ children }) {
    return (
        <>
            <Header />
            
            <main className="">
                {children}
            </main>
            
            <Footer />
        </>
    );
}