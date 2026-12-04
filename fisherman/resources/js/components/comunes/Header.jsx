import React, { useState, useRef, useEffect } from 'react';
import { usePage, Link, router } from '@inertiajs/react';
import { User, Settings, CreditCard, LogOut, ChevronDown } from 'lucide-react';

export default function Header() {

    //Obtener usuario
    const { auth } = usePage().props;
    const nombreUsuario = auth.user ? auth.user.name : 'Invitado';

    //Obtener URL
    const { url } = usePage();
    //Para añadir estilo al enlace (Comprueba la url)
    const isActive = (path) => url.startsWith(path);

    //Estado y referencia del menu de usuario.
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    //Salir del menu al pulsar fuera
    useEffect(() => {
        function clickFuera(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", clickFuera);
        return () => document.removeEventListener("mousedown", clickFuera);
    }, []);

    //Logout en el menu.
    const handleLogout = (e) => {
        e.preventDefault();
        setIsOpen(false);
        router.flushAll();
        router.post('/logout');
    };

    //Comprobar si es admin
    const esAdmin = auth.user && ['administrador', 'admin'].includes(auth.user.rol);
    //Comprobar si es negocio
    const esNegocio = auth.user?.rol === 'negocio';

    return (
        <header className="w-full flex flex-col items-center justify-between bg-cabecera text-blanco px-4 sm:px-8 sm:flex-row py-3 shadow-md gap-4">
            {/* 1. LOGO */}
            <Link href={esAdmin ? '/admin' : '/'} className="text-h1 font-bold tracking-wide hover:opacity-70 transition-opacity shrink-0">
                Fisherman
            </Link>

            {/* 2. ENLACES (Ocultos para administrador: carga directamente su panel) */}
            {auth.user && !esAdmin && (
                <nav className="flex-1  flex-col flex-wrap md:flex justify-center">
                    <ul className="flex flex-wrap justify-center gap-6 text-normal md:text-lg items-center m-0 p-0 list-none">
                        <li>
                            <Link
                                href="/mapa"
                                className={`px-4 py-2 rounded-md transition-colors whitespace-nowrap font-bold ${isActive('/mapa')
                                    ? 'bg-blanco text-cabecera shadow-sm'
                                    : 'text-blanco hover:bg-blanco/10'
                                    }`}
                            >
                                Mapa
                            </Link>
                        </li>
                        {!esNegocio && (
                            <>
                                <li>
                                    <Link
                                        href="/puntos"
                                        className={`px-4 py-2  rounded-md transition-colors whitespace-nowrap font-bold ${isActive('/puntos')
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
                                        className={`px-4 py-2 rounded-md transition-colors whitespace-nowrap font-bold ${isActive('/capturas')
                                            ? 'bg-blanco text-cabecera shadow-sm'
                                            : 'text-blanco hover:bg-blanco/10'
                                            }`}
                                    >
                                        Capturas
                                    </Link>
                                </li>
                            </>
                        )}

                        {esNegocio && (
                            <li>
                                <Link
                                    href="/negocios"
                                    className={`px-4 py-2 rounded-md transition-colors whitespace-nowrap font-bold ${isActive('/negocios')
                                        ? 'bg-blanco text-cabecera shadow-sm'
                                        : 'text-blanco hover:bg-blanco/10'
                                        }`}
                                >
                                    Negocios
                                </Link>
                            </li>
                        )}
                    </ul>
                </nav>
            )}

            {/* 3. MENÚ DE USUARIO*/}
            {auth.user && (
                <div className="relative shrink-0" ref={dropdownRef}>
                    <>
                        <button
                            type="button"
                            onClick={() => setIsOpen(!isOpen)}
                            className="flex items-center border border-blanco/40 rounded-md px-3 py-1.5 gap-2 text-normal md:text-lg bg-blanco/5 hover:bg-principal/20 transition-colors cursor-pointer"
                        >
                            <User className="w-5 h-5" aria-hidden="true" />
                            <span className="text-sm sm:inline-block">{nombreUsuario}</span>
                            <ChevronDown className={`w-5 h-5 transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                        </button>

                        {isOpen && (
                            <div className="absolute right-0 mt-2 w-64 bg-white border border-cabecera/20 rounded-xl shadow-xl py-2 flex flex-col z-50 animate-in fade-in zoom-in-95 duration-150 m-0 p-0">
                                <Link href="/settings" onClick={() => setIsOpen(false)} className="flex items-center justify-center gap-3 px-4 py-3 text-footer font-bold text-cabecera hover:bg-cabecera/5 transition-colors">
                                    <Settings className="w-5 h-5 text-cabecera/70" aria-hidden="true" />
                                    Ajustes
                                </Link>
                                {!esAdmin && (
                                    <Link href="/suscripcion" onClick={() => setIsOpen(false)} className="flex items-center justify-center gap-3 px-4 py-3 text-footer font-bold text-cabecera hover:bg-cabecera/5 transition-colors border-t border-cabecera/10">
                                        <CreditCard className="w-5 h-5 text-cabecera/70" aria-hidden="true" />
                                        Gestionar Suscripción
                                    </Link>
                                )}
                                <button type="button" onClick={handleLogout} className="w-full flex items-center justify-center gap-3 px-4 py-3 text-footer font-bold text-amber-800 hover:bg-red-50 transition-colors border-t border-cabecera/10 cursor-pointer">
                                    <LogOut className="w-5 h-5 text-amber-800" aria-hidden="true" />
                                    Cerrar Sesión
                                </button>
                            </div>
                        )}
                    </>
                </div>

            )}

        </header>
    );
}