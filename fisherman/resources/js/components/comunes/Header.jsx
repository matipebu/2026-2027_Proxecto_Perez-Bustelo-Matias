import React, { useState, useRef, useEffect } from 'react';
import { usePage, Link, router } from '@inertiajs/react';
import { User, Settings, CreditCard, LogOut, ChevronDown } from 'lucide-react';

export default function Header() {
    const { auth } = usePage().props;
    const { url } = usePage();
    const nombreUsuario = auth.user ? auth.user.name : 'Invitado';

    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        function clickFuera(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", clickFuera);
        return () => document.removeEventListener("mousedown", clickFuera);
    }, []);

    const handleLogout = (e) => {
        e.preventDefault();
        router.post('/logout');
    };

    const isActive = (path) => url.startsWith(path);

    return (
        <header className="w-full shrink-0 bg-cabecera text-blanco px-4 sm:px-8 py-4 shadow-md top-0 z-50">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4 mb-2">
                <Link href="/" className="text-xl sm:text-3xl font-bold tracking-wide hover:opacity-90 transition-opacity">
                    Fisherman
                </Link>

                <nav className="relative" ref={dropdownRef}>
                    {auth.user ? (
                        <>
                            <button
                                onClick={() => setIsOpen(!isOpen)}
                                className="flex items-center border border-blanco/40 rounded-md px-3 py-1.5 gap-2 text-normal md:text-lg bg-blanco/5 hover:bg-(--color-principal)/20 transition-colors cursor-pointer"
                            >
                                <User className="w-5 h-5" />
                                <span className="text-normal">{nombreUsuario}</span>
                                <ChevronDown className={`w-5 h-5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                            </button>

                            {isOpen && (
                                <menu className="absolute right-0 mt-2 w-64 bg-white border border-cabecera/20 rounded-xl shadow-xl py-2 flex flex-col z-50 animate-in fade-in zoom-in-95 duration-150 m-0 p-0">
                                    <Link href="/settings" onClick={() => setIsOpen(false)} className="flex items-center justify-center gap-3 px-4 py-3 text-base font-bold text-cabecera hover:bg-cabecera/5 transition-colors">
                                        <Settings className="w-5 h-5  text-cabecera/70" />
                                        Ajustes
                                    </Link>
                                    <Link href="/subscription" onClick={() => setIsOpen(false)} className="flex items-center justify-center gap-3 px-4 py-3 text-base font-bold text-cabecera hover:bg-cabecera/5 transition-colors border-t border-cabecera/10">
                                        <CreditCard className="w-5 h-5 text-cabecera/70" />
                                        Gestionar Suscripción
                                    </Link>
                                    <button onClick={handleLogout} className="w-full flex items-center justify-center gap-3 px-4 py-3 text-base font-bold text-amber-800 hover:bg-red-50 transition-colors border-t border-cabecera/10 cursor-pointer">
                                        <LogOut className="w-5 h-5 text-amber-800" />
                                        Cerrar Sesión
                                    </button>
                                </menu>
                            )}
                        </>
                    ) : (    
                        <Link href="/login" className="text-base md:text-lg font-bold text-blanco hover:text-(--color-principal) transition-colors">
                            Iniciar Sesión
                        </Link>
                    )}
                </nav>
            </div>

            {auth.user && (
                <nav className="w-full max-w-7xl mx-auto mt-4">
                    <ul className="flex w-full justify-center gap-2 sm:gap-6 text-normal md:text-lg items-center overflow-x-auto py-1 scrollbar-none list-none m-0 p-0">
                        <li>
                            <Link 
                                href="/mapa" 
                                className={`px-4 py-2 text-normal rounded-md transition-colors whitespace-nowrap font-bold ${
                                    isActive('/mapa') 
                                        ? 'bg-blanco text-cabecera shadow-sm' 
                                        : 'text-blanco hover:bg-blanco/10'
                                }`}
                            >
                                Mapa
                            </Link>
                        </li>
                        <li>
                            <Link 
                                href="/puntos" 
                                className={`px-4 py-2 text-normal rounded-md transition-colors whitespace-nowrap font-bold ${
                                    isActive('/puntos') 
                                        ? 'bg-blanco text-cabecera shadow-sm' 
                                        : 'text-blanco hover:bg-blanco/10'
                                }`}
                            >
                                Puntos
                            </Link>
                        </li>
                        <li>
                            <Link 
                                href="/capturas" 
                                className={`px-4 py-2 text-normal rounded-md transition-colors whitespace-nowrap font-bold ${
                                    isActive('/capturas') 
                                        ? 'bg-blanco text-cabecera shadow-sm' 
                                        : 'text-blanco hover:bg-blanco/10'
                                }`}
                            >
                                Capturas
                            </Link>
                        </li>
                        <li>
                            <Link 
                                href="/negocios" 
                                className={`px-4 py-2 text-normal rounded-md transition-colors whitespace-nowrap font-bold ${
                                    isActive('/negocios') 
                                        ? 'bg-blanco text-cabecera shadow-sm' 
                                        : 'text-blanco hover:bg-blanco/10'
                                }`}
                            >
                                Negocios
                            </Link>
                        </li>
                    </ul>
                </nav>
            )}
        </header>
    );
}