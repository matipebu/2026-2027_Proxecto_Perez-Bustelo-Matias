<?php

namespace App\Services;

use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class CondicionesMarinasService
{
    private const IDEIHM_BASE = 'https://ideihm.covam.es/api-ihm/getmarea';
    private const OPEN_METEO_FORECAST = 'https://api.open-meteo.com/v1/forecast';
    private const OPEN_METEO_MARINE = 'https://marine-api.open-meteo.com/v1/marine';

    /**
     * Obtiene condiciones meteorológicas, oleaje y mareas para unas coordenadas.
     */
    public function obtenerCondiciones(float $lat, float $lng, bool $esPremium, ?string $fecha = null): array
    {
        $hoy = CarbonImmutable::now('Europe/Madrid')->startOfDay();
        $diasPermitidos = $esPremium ? 7 : 2;
        $fechaConsulta = $this->resolverFechaConsulta($hoy, $diasPermitidos, $fecha);

        $tiempo = $this->obtenerTiempo($lat, $lng, $diasPermitidos);
        $oleaje = $this->obtenerOleaje($lat, $lng, $diasPermitidos);
        $mareas = $this->obtenerMareas($lat, $lng, $fechaConsulta);

        return [
            'es_premium'     => $esPremium,
            'dias_prevision' => $diasPermitidos,
            'fecha_activa'   => $fechaConsulta->format('Y-m-d'),
            'actual'         => array_merge(
                ['municipio' => null],
                $tiempo['actual'] ?? [],
                $oleaje['actual'] ?? []
            ),
            'mareas'         => $mareas,
            'prevision_dias' => $this->construirPrevisionDias(
                $tiempo['dias'] ?? [],
                $oleaje['dias'] ?? [],
                $hoy,
                $diasPermitidos
            ),
            'fuentes'        => [
                'tiempo' => $tiempo !== null ? 'Open-Meteo' : null,
                'mareas' => $mareas !== null ? 'IHM (Anuario de Mareas)' : null,
                'oleaje' => $oleaje !== null ? 'Open-Meteo Marine' : null,
            ],
        ];
    }

    private function resolverFechaConsulta(CarbonImmutable $hoy, int $diasPermitidos, ?string $fecha): CarbonImmutable
    {
        if (! $fecha) {
            return $hoy;
        }

        try {
            $candidata = CarbonImmutable::createFromFormat('Y-m-d', $fecha, 'Europe/Madrid')->startOfDay();
            $maxFecha = $hoy->addDays($diasPermitidos - 1);

            if ($candidata->greaterThanOrEqualTo($hoy) && $candidata->lessThanOrEqualTo($maxFecha)) {
                return $candidata;
            }
        } catch (\Throwable) {
        }

        return $hoy;
    }

    /**
     * Consulta tiempo actual y previsión diaria en Open-Meteo Forecast.
     *
     * @return array<string, mixed>|null
     */
    private function obtenerTiempo(float $lat, float $lng, int $diasPermitidos): ?array
    {
        $latKey = number_format($lat, 2, '.', '');
        $lngKey = number_format($lng, 2, '.', '');

        $json = Cache::remember("meteo:forecast:v2:{$latKey}:{$lngKey}:{$diasPermitidos}", now()->addMinutes(30), function () use ($lat, $lng, $diasPermitidos) {
            return $this->getJson(self::OPEN_METEO_FORECAST, [
                'latitude'      => $lat,
                'longitude'     => $lng,
                'current'       => 'temperature_2m,relative_humidity_2m,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m,weather_code',
                'hourly'        => 'precipitation_probability',
                'daily'         => 'weather_code,temperature_2m_max,temperature_2m_min,wind_speed_10m_max,wind_direction_10m_dominant,precipitation_probability_max',
                'timezone'      => 'Europe/Madrid',
                'forecast_days' => $diasPermitidos,
            ]);
        });

        if (! is_array($json) || ! isset($json['current'])) {
            return null;
        }

        $current = $json['current'];
        $horaActualIso = CarbonImmutable::now('Europe/Madrid')->format('Y-m-d\TH:00');
        $idxHora = isset($json['hourly']['time']) ? array_search($horaActualIso, $json['hourly']['time'], true) : false;

        $dias = [];
        foreach (($json['daily']['time'] ?? []) as $i => $fecha) {
            $dias[$fecha] = [
                'temp_min'         => isset($json['daily']['temperature_2m_min'][$i]) ? (int) round((float) $json['daily']['temperature_2m_min'][$i]) : null,
                'temp_max'         => isset($json['daily']['temperature_2m_max'][$i]) ? (int) round((float) $json['daily']['temperature_2m_max'][$i]) : null,
                'estado_cielo'     => $this->traducirCodigoWmo($json['daily']['weather_code'][$i] ?? null),
                'lluvia_prob'      => isset($json['daily']['precipitation_probability_max'][$i]) ? (int) $json['daily']['precipitation_probability_max'][$i] : null,
                'viento_velocidad' => isset($json['daily']['wind_speed_10m_max'][$i]) ? (int) round((float) $json['daily']['wind_speed_10m_max'][$i]) : null,
                'viento_direccion' => $this->gradosACardinal($json['daily']['wind_direction_10m_dominant'][$i] ?? null),
            ];
        }

        return [
            'actual' => [
                'temperatura'      => isset($current['temperature_2m']) ? round((float) $current['temperature_2m'], 1) : null,
                'estado_cielo'     => $this->traducirCodigoWmo($current['weather_code'] ?? null),
                'viento_velocidad' => isset($current['wind_speed_10m']) ? (int) round((float) $current['wind_speed_10m']) : null,
                'viento_direccion' => $this->gradosACardinal($current['wind_direction_10m'] ?? null),
                'racha_max'        => isset($current['wind_gusts_10m']) ? (int) round((float) $current['wind_gusts_10m']) : null,
                'humedad'          => isset($current['relative_humidity_2m']) ? (int) round((float) $current['relative_humidity_2m']) : null,
                'presion'          => isset($current['pressure_msl']) ? (int) round((float) $current['pressure_msl']) : null,
                'lluvia_prob'      => $idxHora !== false && isset($json['hourly']['precipitation_probability'][$idxHora])
                    ? (int) $json['hourly']['precipitation_probability'][$idxHora]
                    : null,
            ],
            'dias' => $dias,
        ];
    }

    /**
     * Consulta oleaje (altura, periodo, dirección y temperatura del agua) en Open-Meteo Marine.
     *
     * @return array<string, mixed>|null
     */
    private function obtenerOleaje(float $lat, float $lng, int $diasPermitidos): ?array
    {
        $latKey = number_format($lat, 2, '.', '');
        $lngKey = number_format($lng, 2, '.', '');

        $json = Cache::remember("meteo:marine:{$latKey}:{$lngKey}:{$diasPermitidos}", now()->addMinutes(30), function () use ($lat, $lng, $diasPermitidos) {
            return $this->getJson(self::OPEN_METEO_MARINE, [
                'latitude'      => $lat,
                'longitude'     => $lng,
                'current'       => 'wave_height,wave_direction,wave_period,sea_surface_temperature',
                'daily'         => 'wave_height_max,wave_period_max',
                'timezone'      => 'Europe/Madrid',
                'forecast_days' => $diasPermitidos,
            ]);
        });

        if (! is_array($json) || ! isset($json['current'])) {
            return null;
        }

        $current = $json['current'];
        $dias = [];
        foreach (($json['daily']['time'] ?? []) as $i => $fecha) {
            $dias[$fecha] = [
                'olas_max'     => isset($json['daily']['wave_height_max'][$i]) ? round((float) $json['daily']['wave_height_max'][$i], 1) : null,
                'olas_periodo' => isset($json['daily']['wave_period_max'][$i]) ? (int) round((float) $json['daily']['wave_period_max'][$i]) : null,
            ];
        }

        return [
            'actual' => [
                'olas_altura'      => isset($current['wave_height']) ? round((float) $current['wave_height'], 1) : null,
                'olas_periodo'     => isset($current['wave_period']) ? (int) round((float) $current['wave_period']) : null,
                'olas_direccion'   => $this->gradosACardinal($current['wave_direction'] ?? null),
                'agua_temperatura' => isset($current['sea_surface_temperature']) ? round((float) $current['sea_surface_temperature'], 1) : null,
            ],
            'dias' => $dias,
        ];
    }

    /**
     * Consulta mareas oficiales del Instituto Hidrográfico de la Marina (IDEIHM).
     *
     * @return array<string, mixed>|null
     */
    private function obtenerMareas(float $lat, float $lng, CarbonImmutable $fecha): ?array
    {
        $estacion = $this->buscarEstacionMareaCercana($lat, $lng);
        if (! $estacion) {
            return null;
        }

        $idPuerto = $estacion['id'];
        $fechaIso = $fecha->format('Y-m-d');
        $fechaCompacta = $fecha->format('Ymd');

        $cacheKey = "ideihm:marea:v2:{$idPuerto}:{$fechaCompacta}";
        $respuesta = Cache::get($cacheKey);
        if (! is_array($respuesta)) {
            $respuesta = $this->getJson(self::IDEIHM_BASE, [
                'request' => 'gettide',
                'id'      => $idPuerto,
                'format'  => 'json',
                'date'    => $fechaCompacta,
            ], 8);
            if (is_array($respuesta)) {
                Cache::put($cacheKey, $respuesta, now()->addHours(6));
            }
        }

        $mareasNode = $respuesta['mareas'] ?? $respuesta;
        $datosDia = $this->extraerMareasDia($mareasNode, $fechaIso);

        // Respaldo mensual si la consulta por día concreto no devolvió datos
        if (! is_array($datosDia)) {
            $mes = $fecha->format('Ym');
            $cacheMesKey = "ideihm:marea:mes:v2:{$idPuerto}:{$mes}";
            $respMes = Cache::get($cacheMesKey);
            if (! is_array($respMes)) {
                $respMes = $this->getJson(self::IDEIHM_BASE, [
                    'request' => 'gettide',
                    'id'      => $idPuerto,
                    'format'  => 'json',
                    'month'   => $mes,
                ], 8);
                if (is_array($respMes)) {
                    Cache::put($cacheMesKey, $respMes, now()->addHours(12));
                }
            }

            $mareasNode = $respMes['mareas'] ?? $respMes;
            $datosDia = $this->extraerMareasDia($mareasNode, $fechaIso);
        }

        if (! is_array($datosDia)) {
            return null;
        }

        if (isset($datosDia['hora'])) {
            $datosDia = [$datosDia];
        }

        $eventos = [];
        foreach ($datosDia as $evento) {
            if (! is_array($evento) || empty($evento['hora']) || empty($evento['tipo'])) {
                continue;
            }

            $altura = isset($evento['altura'])
                ? number_format((float) str_replace(',', '.', (string) $evento['altura']), 2, ',', '')
                : null;

            $eventos[] = [
                'tipo'   => strtolower((string) $evento['tipo']) === 'pleamar' ? 'Pleamar' : 'Bajamar',
                'hora'   => substr((string) $evento['hora'], 0, 5),
                'altura' => $altura ? "{$altura} m" : '—',
            ];
        }

        return $eventos === [] ? null : [
            'puerto'  => $mareasNode['puerto'] ?? $estacion['puerto'],
            'fecha'   => $fechaIso,
            'eventos' => $eventos,
        ];
    }

    /**
     * @return array{id: string, puerto: string}|null
     */
    private function buscarEstacionMareaCercana(float $lat, float $lng): ?array
    {
        $cacheKey = 'ideihm:estaciones:v2';
        $estaciones = Cache::get($cacheKey);
        if (! is_array($estaciones) || $estaciones === []) {
            $lista = $this->getJson(self::IDEIHM_BASE, [
                'request' => 'getlist',
                'format'  => 'json',
            ], 8);
            $estaciones = is_array($lista) ? $this->extraerEstacionesRecursivo($lista) : [];
            if ($estaciones !== []) {
                Cache::put($cacheKey, $estaciones, now()->addDays(7));
            }
        }

        $mejor = null;
        $mejorDist = PHP_FLOAT_MAX;

        foreach ($estaciones as $item) {
            $dist = $this->distanciaKm($lat, $lng, $item['lat'], $item['lon']);
            if ($dist < $mejorDist) {
                $mejorDist = $dist;
                $mejor = ['id' => $item['id'], 'puerto' => $item['puerto']];
            }
        }

        return $mejor;
    }

    /**
     * @param array<string, mixed> $query
     * @return array<string, mixed>|null
     */
    private function getJson(string $url, array $query = [], int $timeout = 6): ?array
    {
        try {
            $resp = Http::timeout($timeout)->acceptJson()->get($url, $query);
            if (! $resp->ok()) {
                return null;
            }

            $body = $resp->body();
            if ($body === '') {
                return null;
            }

            if (! mb_check_encoding($body, 'UTF-8')) {
                $body = mb_convert_encoding($body, 'UTF-8', 'ISO-8859-15,ISO-8859-1');
            }

            $json = json_decode($body, true);

            return $json ? $json :  null;
        } catch (\Throwable $e) {
            Log::warning('Error consultando API marina/meteorológica', [
                'url'     => $url,
                'mensaje' => $e->getMessage(),
            ]);

            return null;
        }
    }

    /**
     * @return array<int|string, mixed>|null
     */
    private function extraerMareasDia(mixed $mareasNode, string $fechaIso): ?array
    {
        $datos = is_array($mareasNode) ? ($mareasNode['datos'] ?? null) : null;
        if (! is_array($datos)) {
            return null;
        }

        if (isset($datos['marea'])) {
            return is_array($datos['marea']) ? $datos['marea'] : null;
        }

        foreach ($datos as $dia) {
            if (($dia['fecha'] ?? null) === $fechaIso && isset($dia['marea']) && is_array($dia['marea'])) {
                return $dia['marea'];
            }
        }

        return $datos[0]['marea'] ?? null;
    }

    /**
     * @param array<int|string, mixed> $nodo
     * @return array<int, array{id: string, puerto: string, lat: float, lon: float}>
     */
    private function extraerEstacionesRecursivo(array $nodo): array
    {
        $lat = $nodo['lat'] ?? $nodo['latitud'] ?? null;
        $lng = $nodo['lon'] ?? $nodo['lng'] ?? $nodo['longitud'] ?? null;
        $id = $nodo['id'] ?? $nodo['codigo'] ?? null;
        $puerto = $nodo['puerto'] ?? $nodo['nombre'] ?? null;

        if (is_numeric($lat) && is_numeric($lng) && $id !== null && $puerto !== null) {
            return [['id' => (string) $id, 'puerto' => (string) $puerto, 'lat' => (float) $lat, 'lon' => (float) $lng]];
        }

        $encontradas = [];
        foreach ($nodo as $hijo) {
            if (is_array($hijo)) {
                array_push($encontradas, ...$this->extraerEstacionesRecursivo($hijo));
            }
        }

        return $encontradas;
    }

    /**
     * @param array<string, array<string, mixed>> $tiempoDias
     * @param array<string, array<string, mixed>> $oleajeDias
     * @return array<int, array<string, mixed>>
     */
    private function construirPrevisionDias(array $tiempoDias, array $oleajeDias, CarbonImmutable $hoy, int $diasPermitidos): array
    {
        $nombresCortos = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
        $resultado = [];

        for ($i = 0; $i < $diasPermitidos; $i++) {
            $fechaObj = $hoy->addDays($i);
            $fecha = $fechaObj->format('Y-m-d');
            $tiempoDia = $tiempoDias[$fecha] ?? [];
            $oleajeDia = $oleajeDias[$fecha] ?? [];

            $etiqueta = match ($i) {
                0 => 'Hoy',
                1 => 'Mañana',
                default => $nombresCortos[$fechaObj->dayOfWeek] . ' ' . $fechaObj->format('d'),
            };

            $resultado[] = [
                'fecha'            => $fecha,
                'etiqueta'         => $etiqueta,
                'temp_min'         => $tiempoDia['temp_min'] ?? null,
                'temp_max'         => $tiempoDia['temp_max'] ?? null,
                'estado_cielo'     => $tiempoDia['estado_cielo'] ?? null,
                'lluvia_prob'      => $tiempoDia['lluvia_prob'] ?? null,
                'viento_velocidad' => $tiempoDia['viento_velocidad'] ?? null,
                'viento_direccion' => $tiempoDia['viento_direccion'] ?? null,
                'olas_max'         => $oleajeDia['olas_max'] ?? null,
                'olas_periodo'     => $oleajeDia['olas_periodo'] ?? null,
            ];
        }

        return $resultado;
    }

    private function distanciaKm(float $lat1, float $lng1, float $lat2, float $lng2): float
    {
        $dLat = deg2rad($lat2 - $lat1);
        $dLng = deg2rad($lng2 - $lng1);
        $a = sin($dLat / 2) ** 2 + cos(deg2rad($lat1)) * cos(deg2rad($lat2)) * sin($dLng / 2) ** 2;

        return 2 * 6371.0 * asin(min(1.0, sqrt($a)));
    }

    private function gradosACardinal(mixed $grados): ?string
    {
        if (! is_numeric($grados)) {
            return null;
        }

        $rumbos = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];

        return $rumbos[(int) round((((float) $grados) % 360) / 45) % 8];
    }

    private function traducirCodigoWmo(mixed $codigo): ?string
    {
        if (! is_numeric($codigo)) {
            return null;
        }

        return match ((int) $codigo) {
            0 => 'Despejado',
            1 => 'Poco nuboso',
            2 => 'Nubes y claros',
            3 => 'Cubierto',
            45, 48 => 'Niebla',
            51, 53, 55, 56, 57 => 'Llovizna',
            61, 63, 65, 66, 67 => 'Lluvia',
            71, 73, 75, 77 => 'Nieve',
            80, 81, 82 => 'Chubascos',
            85, 86 => 'Nieve intermitente',
            95, 96, 99 => 'Tormenta',
            default => 'Variable',
        };
    }
}
