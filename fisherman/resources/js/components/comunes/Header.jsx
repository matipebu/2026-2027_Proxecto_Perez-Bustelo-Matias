import React, { useState, useRef, useEffect } from 'react';
import { usePage, Link, router } from '@inertiajs/react';
import { User,Settings, CreditCard, LogOut, ChevronDown } from 'lucide-react';

export default function Header() {

    //Obtenemos los usuarios
    const { auth } = usePage().props;
    const nombreUsuario = auth.user ? auth.user.name : 'Invitado';


    //Variables de ddl para saber si esta abierto
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    //Si se hace click fuera
    useEffect(() => {
        function clickFuera(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", clickFuera);
        return () => document.removeEventListener("mousedown", clickFuera);
    }, []);

    //logout
    const handleLogout = (e) => {
        e.preventDefault();
        router.post('/logout');
    };

    return (
        <header className="w-full bg-cabecera text-blanco px-4 sm:px-8 py-4 shadow-md  top-0 z-50">

            {/*MENU DE USUARIO */}
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4 mb-2">
                <a href="/" className="text-xl sm:text-4xl font-bold tracking-wide hover:opacity-90 transition-opacity">
                    Fisherman
                </a>

                <div className="relative" ref={dropdownRef}>
                    {auth.user ? (
                        <>
                            <button
                                onClick={() => setIsOpen(!isOpen)}
                                className="flex items-center border border-blanco/40 rounded-md px-3 py-1 gap-2 text-footer bg-blanco/5 hover:bg-principal-claro/20 transition-colors cursor-pointer"
                            >
                               <User />
                                <span className="font-medium">{nombreUsuario}</span>
                                <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                            </button>

                            {isOpen && (
                                <div className="absolute right-0 mt-2 w-56 bg-white border border-cabecera/20 rounded-xl shadow-xl py-2 flex flex-col z-50 animate-in fade-in zoom-in-95 duration-150">
                                    <Link
                                        href="/settings"
                                        onClick={() => setIsOpen(false)}
                                        className="flex items-center justify-center gap-3 px-4 py-2.5 text-sm font-bold text-cabecera hover:bg-cabecera/5 transition-colors"
                                    >
                                        <Settings className="w-4 h-4 text-cabecera/70" />
                                        Ajustes
                                    </Link>

                                    <Link
                                        href="/subscription"
                                        onClick={() => setIsOpen(false)}
                                        className="flex items-center justify-center gap-3 px-4 py-2.5 text-sm font-bold text-cabecera hover:bg-cabecera/5 transition-colors border-t border-cabecera/10"
                                    >
                                        <CreditCard className="w-4 h-4 text-cabecera/70" />
                                        Gestionar Suscripción
                                    </Link>

                                    <button
                                        onClick={handleLogout}
                                        className="w-full flex items-center justify-center gap-3 px-4 py-2.5 text-sm font-bold text-amber-800 hover:bg-red-50 transition-colors border-t border-cabecera/10 cursor-pointer"
                                    >
                                        <LogOut className="w-4 h-4 text-amber-800" />
                                        Cerrar Sesión
                                    </button>
                                </div>
                            )}
                        </>
                    ) : (    
                            <a href="/login" className="text-sm font-bold text-blanco hover:text-principal-claro transition-colors">
                                Iniciar Sesión
                            </a>
                    )}
                </div>
            </div>


            {auth.user && (
                <nav className="max-w-7xl mx-auto">
                    <ul className="flex gap-4 sm:gap-8 text-footer items-center overflow-x-auto py-1 scrollbar-none">
                        <li>
                            <a href="#mapa" className="hover:text-principal-claro transition-colors whitespace-nowrap">
                                Mapa
                            </a>
                        </li>
                        <li><a href="#puntos" className="hover:text-principal-claro transition-colors whitespace-nowrap">Puntos</a></li>
                        <li><a href="#capturas" className="hover:text-principal-claro transition-colors whitespace-nowrap">Capturas</a></li>
                        <li><a href="#negocios" className="hover:text-principal-claro transition-colors whitespace-nowrap">Negocios</a></li>
                    </ul>
                </nav>
            )}
        </header>
    );
}