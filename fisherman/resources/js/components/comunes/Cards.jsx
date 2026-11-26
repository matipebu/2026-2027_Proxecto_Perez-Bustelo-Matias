import React from 'react';
import { Link } from '@inertiajs/react';
import { Fish } from 'lucide-react';
import { Card } from '../ui/card';
import Button from './Button';

/**
 * TARJETA DE PUNTO (Item individual para listas)
 */
export function CardPunto({ titulo, subtitulo, urlCapturas, urlEditar, accionEliminar }) {
    return (
        <li className="w-full list-none">
            <Card className="bg-blanco rounded-xl p-4 shadow-sm flex flex-col gap-4 border border-borde-oscuro/10">
                <section className="flex items-center gap-4 m-0 p-0">
                    <figure className="bg-cabecera text-blanco w-14 h-14 rounded-full shrink-0 m-0 flex items-center justify-center shadow-inner">
                        <Fish className="w-7 h-7" />
                    </figure>
                    
                    <section className="flex flex-col m-0 p-0">
                        <h3 className="font-bold text-lg text-cabecera m-0 leading-tight">
                            {titulo}
                        </h3>
                        <p className="text-[13px] text-borde-oscuro/70 m-0 mt-1">
                            {subtitulo}
                        </p>
                    </section>
                </section>

                <section className="flex flex-wrap gap-2 w-full m-0 p-0">
                    <Link 
                        href={urlCapturas} 
                        className="flex-1 bg-cabecera hover:bg-principal text-blanco text-center text-sm font-medium py-2 px-2.5 rounded shadow-sm transition-colors flex items-center justify-center whitespace-nowrap"
                    >
                        Ver Capturas
                    </Link>
                    <Link 
                        href={urlEditar} 
                        className="flex-1 bg-transparent border border-cabecera text-cabecera hover:bg-cabecera/5 text-center text-sm font-medium py-2 px-2.5 rounded transition-colors flex items-center justify-center"
                    >
                        Editar
                    </Link>
                    {accionEliminar && (
                        <Button
                            onClick={accionEliminar}
                            className="flex-1 bg-transparent border-2 border-alerta-borde text-alerta-borde! hover:bg-alerta-fondo text-center text-sm font-bold py-2 px-2.5 rounded transition-colors cursor-pointer shadow-none flex items-center justify-center"
                        >
                            Eliminar
                        </Button>
                    )}
                </section>
            </Card>
        </li>
    );
}

/**
 * TARJETA DE CAPTURA (Item individual para listas)
 */
export function CardCaptura({ especie, fecha, peso, tamano, imagenUrl, urlEditar, accionEliminar }) {
    return (
        <li className="w-full list-none">
            <Card className="bg-blanco rounded-xl p-4 shadow-sm flex flex-col gap-4 border border-borde-oscuro/10">
                <section className="flex gap-4 items-start m-0 p-0">
                    <figure className="w-28 h-28 shrink-0 m-0 p-0 bg-fondo rounded-lg overflow-hidden border border-borde-oscuro/10 shadow-sm">
                        <img 
                            src={imagenUrl || '/images/captura-defecto.svg'} 
                            alt={`Captura de ${especie}`} 
                            className="w-full h-full object-cover" 
                        />
                    </figure>
                    
                    <section className="flex flex-col flex-1 m-0 p-0 gap-2">
                        <h3 className="font-bold text-xl text-cabecera m-0 leading-none">
                            {especie}
                        </h3>
                        
                        <span className="flex flex-col gap-2 m-0 p-0">
                            <p className="flex flex-col leading-tight m-0">
                                <span className="text-[11px] font-bold text-cabecera uppercase tracking-wider">Fecha</span>
                                <span>{fecha}</span>
                            </p>
                            
                            <span className="flex gap-6">
                                <p className="flex flex-col leading-tight m-0">
                                    <span className="text-[11px] font-bold text-cabecera uppercase tracking-wider">Peso</span>
                                    <span className="text-sm text-borde-oscuro m-0 font-medium">{peso}</span>
                                </p>
                                <p className="flex flex-col leading-tight m-0">
                                    <span className="text-[11px] font-bold text-cabecera uppercase tracking-wider">Tamaño</span>
                                    <span className="text-sm text-borde-oscuro m-0 font-medium">{tamano}</span>
                                </p>
                            </span>
                        </span>
                    </section>
                </section>

                <section className="flex gap-3 w-full m-0 p-0">
                    <Link 
                        href={urlEditar} 
                        className="flex-1 bg-transparent border-2 border-cabecera text-cabecera hover:bg-cabecera/5 text-center text-sm font-bold py-2 rounded transition-colors flex items-center justify-center"
                    >
                        Editar
                    </Link>
                    
                    <Button 
                        onClick={accionEliminar} 
                        className="flex-1 bg-transparent border-2 border-alerta-borde text-alerta-borde! hover:bg-alerta-fondo text-center text-sm font-bold py-2 rounded transition-colors cursor-pointer shadow-none flex items-center justify-center"
                    >
                        Eliminar
                    </Button>
                </section>
            </Card>
        </li>
    );
}