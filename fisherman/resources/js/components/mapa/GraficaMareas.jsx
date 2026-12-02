import React, { useState } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';

const MEDIA_MAREA_MIN = 372; // ~6 h 12 min entre pleamar y bajamar

function parsearMinutos(hora) {
    const [h, m] = String(hora || '')
        .split(':')
        .map(Number);
    if (Number.isNaN(h) || Number.isNaN(m)) return null;
    return h * 60 + m;
}

function parsearAltura(altura) {
    const num = Number.parseFloat(String(altura || '').replace(',', '.'));
    return Number.isNaN(num) ? null : num;
}

function formatearHora(minutos) {
    const clamped = Math.max(0, Math.min(1440, Math.round(minutos)));
    const h = Math.floor(clamped / 60);
    const m = clamped % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function construirAnclas(eventos) {
    const validos = eventos
        .map((e) => ({
            ...e,
            min: parsearMinutos(e.hora),
            metros: parsearAltura(e.altura),
        }))
        .filter((e) => e.min !== null && e.metros !== null)
        .sort((a, b) => a.min - b.min);

    if (validos.length < 2) return { validos, anclas: [] };

    const pleamares = validos
        .filter((e) => e.tipo === 'Pleamar')
        .map((e) => e.metros);
    const bajamares = validos
        .filter((e) => e.tipo === 'Bajamar')
        .map((e) => e.metros);

    const mediaPleamar =
        pleamares.length > 0
            ? pleamares.reduce((a, b) => a + b, 0) / pleamares.length
            : Math.max(...validos.map((e) => e.metros));
    const mediaBajamar =
        bajamares.length > 0
            ? bajamares.reduce((a, b) => a + b, 0) / bajamares.length
            : Math.min(...validos.map((e) => e.metros));

    const primero = validos[0];
    const ultimo = validos[validos.length - 1];

    const antes = {
        min: primero.min - MEDIA_MAREA_MIN,
        metros: primero.tipo === 'Pleamar' ? mediaBajamar : mediaPleamar,
    };
    const despues = {
        min: ultimo.min + MEDIA_MAREA_MIN,
        metros: ultimo.tipo === 'Pleamar' ? mediaBajamar : mediaPleamar,
    };

    return {
        validos,
        anclas: [antes, ...validos, despues],
    };
}

function interpolarAltura(anclas, minuto) {
    for (let i = 0; i < anclas.length - 1; i++) {
        const a = anclas[i];
        const b = anclas[i + 1];
        if (minuto >= a.min && minuto <= b.min) {
            const span = b.min - a.min || 1;
            const mu = (minuto - a.min) / span;
            return (
                a.metros +
                (b.metros - a.metros) * ((1 - Math.cos(Math.PI * mu)) / 2)
            );
        }
    }
    return anclas[anclas.length - 1]?.metros ?? 0;
}

export default function GraficaMareas({
    eventos = [],
    esHoy = false,
    claseAltura = 'h-36',
}) {
    const [minHover, setMinHover] = useState(null);
    const { validos, anclas } = construirAnclas(eventos);

    if (anclas.length < 2) return null;

    const width = 340;
    const height = 148;
    const padLeft = 28;
    const padRight = 10;
    const padTop = 22;
    const padBottom = 22;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;

    const todasAlturas = anclas.map((a) => a.metros);
    const minReal = Math.min(...todasAlturas);
    const maxReal = Math.max(...todasAlturas);
    const minEje = Math.max(0, Math.floor(minReal * 2) / 2 - 0.5);
    const maxEje = Math.ceil(maxReal * 2) / 2 + 0.5;
    const spanEje = maxEje - minEje || 1;

    const xDeMin = (min) => padLeft + (min / 1440) * plotW;
    const yDeMetros = (m) => padTop + (1 - (m - minEje) / spanEje) * plotH;

    const pasosY = [];
    const paso = spanEje > 3 ? 1 : 0.5;
    for (let v = minEje; v <= maxEje + 0.001; v += paso) {
        pasosY.push(Number(v.toFixed(1)));
    }

    const puntosCurva = [];
    for (let min = 0; min <= 1440; min += 10) {
        const x = xDeMin(min).toFixed(1);
        const y = yDeMetros(interpolarAltura(anclas, min)).toFixed(1);
        puntosCurva.push(`${x},${y}`);
    }

    const pathLinea = `M ${puntosCurva.join(' L ')}`;
    const baseY = height - padBottom;
    const pathArea = `${pathLinea} L ${xDeMin(1440).toFixed(1)},${baseY} L ${xDeMin(0).toFixed(1)},${baseY} Z`;

    const ahora = new Date();
    const ahoraMin = ahora.getHours() * 60 + ahora.getMinutes();
    const alturaAhora = interpolarAltura(anclas, ahoraMin);
    const alturaDespues = interpolarAltura(
        anclas,
        Math.min(1440, ahoraMin + 10),
    );
    const subiendo = alturaDespues >= alturaAhora;
    const xAhora = xDeMin(ahoraMin);
    const yAhora = yDeMetros(alturaAhora);

    const minActivo = minHover ?? (esHoy ? ahoraMin : null);
    const alturaActiva =
        minActivo !== null ? interpolarAltura(anclas, minActivo) : null;

    const manejarMovimiento = (e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        if (!rect.width) return;
        const xRel = ((e.clientX - rect.left) / rect.width) * width;
        const min = Math.round(((xRel - padLeft) / plotW) * 1440);
        setMinHover(Math.max(0, Math.min(1440, min)));
    };

    return (
        <div className="rounded-md border border-borde-oscuro/15 bg-blanco p-3 shadow-xs">
            <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px]">
                {minHover !== null && alturaActiva !== null ? (
                    <span className="font-bold text-cabecera">
                        {formatearHora(minHover)} ·{' '}
                        {alturaActiva.toFixed(2).replace('.', ',')} m
                    </span>
                ) : esHoy ? (
                    <span
                        className={`inline-flex items-center gap-1 font-bold ${
                            subiendo
                                ? 'text-principal'
                                : 'text-punto-seleccionado'
                        }`}
                    >
                        {subiendo ? (
                            <ArrowUp className="h-3 w-3" />
                        ) : (
                            <ArrowDown className="h-3 w-3" />
                        )}
                        {subiendo ? 'Subiendo' : 'Bajando'} ·{' '}
                        {alturaAhora.toFixed(2).replace('.', ',')} m
                    </span>
                ) : (
                    <span className="font-medium text-borde-oscuro/70">
                        Altura de marea (m)
                    </span>
                )}

                <span className="flex items-center gap-2 text-[10px] text-borde-oscuro/65">
                    <span className="inline-flex items-center gap-1">
                        <span className="h-2 w-2 rounded-full bg-principal" />
                        Pleamar
                    </span>
                    <span className="inline-flex items-center gap-1">
                        <span className="h-2 w-2 rounded-full bg-punto-seleccionado" />
                        Bajamar
                    </span>
                </span>
            </div>

            <svg
                viewBox={`0 0 ${width} ${height}`}
                className={`${claseAltura} w-full cursor-crosshair select-none`}
                role="img"
                aria-label="Gráfica de predicción de mareas"
                onMouseMove={manejarMovimiento}
                onMouseLeave={() => setMinHover(null)}
            >
                <defs>
                    <linearGradient
                        id="gradienteMarea"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                    >
                        <stop
                            offset="0%"
                            stopColor="#14586b"
                            stopOpacity="0.35"
                        />
                        <stop
                            offset="100%"
                            stopColor="#14586b"
                            stopOpacity="0.03"
                        />
                    </linearGradient>
                </defs>

                {/* Rejilla horizontal (metros) */}
                {pasosY.map((val) => {
                    const y = yDeMetros(val);
                    return (
                        <g key={val}>
                            <line
                                x1={padLeft}
                                y1={y}
                                x2={width - padRight}
                                y2={y}
                                stroke="#0f2a3d"
                                strokeOpacity="0.09"
                                strokeDasharray="2 2"
                                strokeWidth="1"
                            />
                            <text
                                x={padLeft - 4}
                                y={y + 3}
                                textAnchor="end"
                                fontSize="8"
                                fill="#1a1a1a"
                                fillOpacity="0.55"
                            >
                                {val.toFixed(1).replace('.0', '')}m
                            </text>
                        </g>
                    );
                })}

                {/* Rejilla vertical cada 6 horas */}
                {[0, 360, 720, 1080, 1440].map((min) => {
                    const x = xDeMin(min);
                    return (
                        <g key={min}>
                            <line
                                x1={x}
                                y1={padTop}
                                x2={x}
                                y2={baseY}
                                stroke="#0f2a3d"
                                strokeOpacity="0.08"
                                strokeWidth="1"
                            />
                            <text
                                x={x}
                                y={height - 5}
                                textAnchor={
                                    min === 0
                                        ? 'start'
                                        : min === 1440
                                          ? 'end'
                                          : 'middle'
                                }
                                fontSize="8"
                                fill="#1a1a1a"
                                fillOpacity="0.55"
                            >
                                {String(min / 60).padStart(2, '0')}:00
                            </text>
                        </g>
                    );
                })}

                {/* Área y curva de marea */}
                <path d={pathArea} fill="url(#gradienteMarea)" />
                <path
                    d={pathLinea}
                    fill="none"
                    stroke="#14586b"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                />

                {/* Marca de hora actual */}
                {esHoy && (
                    <g>
                        <line
                            x1={xAhora}
                            y1={padTop}
                            x2={xAhora}
                            y2={baseY}
                            stroke="#0f2a3d"
                            strokeWidth="1.2"
                            strokeDasharray="3 3"
                            strokeOpacity="0.55"
                        />
                        <circle
                            cx={xAhora}
                            cy={yAhora}
                            r="4"
                            fill="#0f2a3d"
                            stroke="#ffffff"
                            strokeWidth="1.5"
                        />
                    </g>
                )}

                {/* Cursor interactivo al pasar el ratón */}
                {minHover !== null && alturaActiva !== null && (
                    <g>
                        <line
                            x1={xDeMin(minHover)}
                            y1={padTop}
                            x2={xDeMin(minHover)}
                            y2={baseY}
                            stroke="#c2410c"
                            strokeWidth="1"
                            strokeOpacity="0.65"
                        />
                        <circle
                            cx={xDeMin(minHover)}
                            cy={yDeMetros(alturaActiva)}
                            r="3.8"
                            fill="#c2410c"
                            stroke="#ffffff"
                            strokeWidth="1.3"
                        />
                    </g>
                )}

                {/* Puntos de pleamar / bajamar con etiqueta limpia */}
                {validos.map((ev, idx) => {
                    const cx = xDeMin(ev.min);
                    const cy = yDeMetros(ev.metros);
                    const esPleamar = ev.tipo === 'Pleamar';
                    const color = esPleamar ? '#14586b' : '#c2410c';
                    const labelX = Math.max(
                        padLeft + 22,
                        Math.min(width - padRight - 22, cx),
                    );
                    const labelY = esPleamar ? cy - 8 : cy + 13;

                    return (
                        <g key={`${ev.hora}-${idx}`}>
                            <circle
                                cx={cx}
                                cy={cy}
                                r="3.4"
                                fill={color}
                                stroke="#ffffff"
                                strokeWidth="1.3"
                            />
                            <text
                                x={labelX}
                                y={labelY}
                                textAnchor="middle"
                                fontSize="8.5"
                                fontWeight="700"
                                fill={color}
                            >
                                {ev.hora} ·{' '}
                                {ev.metros.toFixed(2).replace('.', ',')}m
                            </text>
                        </g>
                    );
                })}
            </svg>
        </div>
    );
}
