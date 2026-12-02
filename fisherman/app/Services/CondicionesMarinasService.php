<?php

namespace App\Services;

use Carbon\CarbonImmutable;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class CondicionesMarinasService
{
    private const AEMET_BASE = 'https://opendata.aemet.es/opendata/api';
    private const IDEIHM_BASE = 'https://ideihm.covam.es/api-ihm/getmarea';
    private const OPEN_METEO_FORECAST = 'https://api.open-meteo.com/v1/forecast';
    private const OPEN_METEO_MARINE = 'https://marine-api.open-meteo.com/v1/marine';

    /**
     * Obtiene condiciones meteorológicas, oleaje y mareas para unas coordenadas.
     *
     */
    public function obtenerCondiciones(float $lat, float $lng, bool $esPremium, ?string $fecha = null): array
    {
        $hoy = CarbonImmutable::now('Europe/Madrid')->startOfDay();
        $diasPermitidos = $esPremium ? 7 : 2;
        $maxFecha = $hoy->addDays($diasPermitidos - 1);

        $fechaConsulta = $hoy;
        if ($fecha) {
            try {
                $candidata = CarbonImmutable::createFromFormat('Y-m-d', $fecha, 'Europe/Madrid')->startOfDay();
                if ($candidata->greaterThanOrEqualTo($hoy) && $candidata->lessThanOrEqualTo($maxFecha)) {
                    $fechaConsulta = $candidata;
                }
            } catch (\Throwable) {
                $fechaConsulta = $hoy;
            }
        }

        $fechaIso = $fechaConsulta->format('Y-m-d');
        $fechaCompacta = $fechaConsulta->format('Ymd');

        $aemet = $this->obtenerDatosAemet($lat, $lng, $diasPermitidos);
        $openMeteo = $this->obtenerOpenMeteoForecast($lat, $lng, $diasPermitidos);
        $oleaje = $this->obtenerOleajeMarino($lat, $lng, $diasPermitidos);
        $mareas = $this->obtenerMareasIhm($lat, $lng, $fechaCompacta, $fechaIso);

        $fuenteTiempo = $aemet !== null ? 'AEMET OpenData' : ($openMeteo !== null ? 'Open-Meteo' : null);

        $actual = $this->combinarActual($aemet['actual'] ?? null, $openMeteo['actual'] ?? null, $oleaje['actual'] ?? null, $aemet['municipio'] ?? null);
        $previsionDias = $this->combinarPrevisionDias(
            $aemet['dias'] ?? null,
            $openMeteo['dias'] ?? null,
            $oleaje['dias'] ?? null,
            $hoy,
            $diasPermitidos
        );

        return [
            'es_premium'     => $esPremium,
            'dias_prevision' => $diasPermitidos,
            'fecha_activa'   => $fechaIso,
            'actual'         => $actual,
            'mareas'         => $mareas,
            'prevision_dias' => $previsionDias,
            'fuentes'        => [
                'tiempo' => $fuenteTiempo,
                'mareas' => $mareas !== null ? 'IHM (Anuario de Mareas)' : null,
                'oleaje' => $oleaje !== null ? 'Open-Meteo Marine' : null,
            ],
        ];
    }

    /**
     * Consulta AEMET OpenData (horaria + diaria) si hay clave configurada.
     *
     * @return array<string, mixed>|null
     */
    private function obtenerDatosAemet(float $lat, float $lng, int $diasPermitidos): ?array
    {
        $apiKey = config('services.aemet.key');
        if (! is_string($apiKey) || trim($apiKey) === '') {
            return null;
        }

        $municipio = $this->buscarMunicipioAemetCercano($lat, $lng, $apiKey);
        if (! $municipio) {
            return null;
        }

        $codigo = preg_replace('/\D+/', '', (string) ($municipio['id'] ?? ''));
        if ($codigo === '') {
            return null;
        }

        $horaria = Cache::remember("aemet:horaria:{$codigo}", now()->addMinutes(30), function () use ($codigo, $apiKey) {
            return $this->peticionAemet(self::AEMET_BASE . "/prediccion/especifica/municipio/horaria/{$codigo}", $apiKey);
        });

        $diaria = Cache::remember("aemet:diaria:{$codigo}", now()->addMinutes(60), function () use ($codigo, $apiKey) {
            return $this->peticionAemet(self::AEMET_BASE . "/prediccion/especifica/municipio/diaria/{$codigo}", $apiKey);
        });

        if (! is_array($horaria) && ! is_array($diaria)) {
            return null;
        }

        return [
            'municipio' => $municipio['nombre'] ?? null,
            'actual'    => $this->extraerActualAemet($horaria),
            'dias'      => $this->extraerDiasAemet($diaria, $diasPermitidos),
        ];
    }

    /**
     * Descarga y cachea el maestro de municipios de AEMET para encontrar el más cercano.
     *
     * @return array<string, mixed>|null
     */
    private function buscarMunicipioAemetCercano(float $lat, float $lng, string $apiKey): ?array
    {
        $municipios = Cache::remember('aemet:municipios', now()->addDays(7), function () use ($apiKey) {
            return $this->peticionAemet(self::AEMET_BASE . '/maestro/municipios', $apiKey);
        });

        if (! is_array($municipios) || $municipios === []) {
            return null;
        }

        $mejor = null;
        $mejorDist = PHP_FLOAT_MAX;

        foreach ($municipios as $item) {
            if (! isset($item['latitud_dec'], $item['longitud_dec'], $item['id'])) {
                continue;
            }

            $dist = $this->distanciaKm($lat, $lng, (float) $item['latitud_dec'], (float) $item['longitud_dec']);
            if ($dist < $mejorDist) {
                $mejorDist = $dist;
                $mejor = $item;
            }
        }

        return $mejor;
    }

    /**
     * Ejecuta el flujo en dos pasos de AEMET OpenData y convierte la respuesta a UTF-8.
     */
    private function peticionAemet(string $url, string $apiKey): mixed
    {
        try {
            $paso1 = Http::timeout(6)
                ->withHeaders(['api_key' => $apiKey])
                ->get($url);

            if (! $paso1->ok()) {
                return null;
            }

            $meta = $this->decodificarJsonUtf8($paso1);
            $urlDatos = $meta['datos'] ?? null;
            if (! is_string($urlDatos) || $urlDatos === '') {
                return null;
            }

            $paso2 = Http::timeout(8)->get($urlDatos);
            if (! $paso2->ok()) {
                return null;
            }

            return $this->decodificarJsonUtf8($paso2);
        } catch (\Throwable) {
            return null;
        }
    }

    private function decodificarJsonUtf8(Response $response): mixed
    {
        $body = $response->body();
        if ($body === '') {
            return null;
        }

        if (! mb_check_encoding($body, 'UTF-8')) {
            $body = mb_convert_encoding($body, 'UTF-8', 'ISO-8859-15,ISO-8859-1');
        }

        return json_decode($body, true);
    }

    /**
     * Extrae temperatura, viento, cielo, humedad y lluvia de la hora actual desde AEMET horaria.
     *
     * @return array<string, mixed>|null
     */
    private function extraerActualAemet(?array $horaria): ?array
    {
        $dias = $horaria[0]['prediccion']['dia'] ?? null;
        if (! is_array($dias) || $dias === []) {
            return null;
        }

        $ahora = CarbonImmutable::now('Europe/Madrid');
        $fechaHoy = $ahora->format('Y-m-d');
        $horaActual = $ahora->format('H');

        $diaHoy = collect($dias)->first(fn ($d) => str_starts_with((string) ($d['fecha'] ?? ''), $fechaHoy)) ?? $dias[0];

        $tempItem = $this->buscarPorPeriodoHora($diaHoy['temperatura'] ?? [], $horaActual);
        $cieloItem = $this->buscarPorPeriodoHora($diaHoy['estadoCielo'] ?? [], $horaActual);
        $humedadItem = $this->buscarPorPeriodoHora($diaHoy['humedadRelativa'] ?? [], $horaActual);
        $lluviaItem = $this->buscarPorPeriodoRango($diaHoy['probPrecipitacion'] ?? [], (int) $horaActual);

        $vientoDir = null;
        $vientoVel = null;
        $rachaMax = null;

        foreach (($diaHoy['vientoAndRachaMax'] ?? []) as $item) {
            if (($item['periodo'] ?? null) === $horaActual || $vientoVel === null) {
                if (! empty($item['direccion'][0])) {
                    $vientoDir = $item['direccion'][0];
                }
                if (isset($item['velocidad'][0]) && is_numeric($item['velocidad'][0])) {
                    $vientoVel = (int) round((float) $item['velocidad'][0]);
                }
                if (isset($item['value']) && is_numeric($item['value'])) {
                    $rachaMax = (int) round((float) $item['value']);
                }
                if (($item['periodo'] ?? null) === $horaActual) {
                    break;
                }
            }
        }

        return [
            'temperatura'      => isset($tempItem['value']) && is_numeric($tempItem['value']) ? round((float) $tempItem['value'], 1) : null,
            'estado_cielo'     => $cieloItem['descripcion'] ?? null,
            'viento_velocidad' => $vientoVel,
            'viento_direccion' => $vientoDir,
            'racha_max'        => $rachaMax,
            'humedad'          => isset($humedadItem['value']) && is_numeric($humedadItem['value']) ? (int) $humedadItem['value'] : null,
            'lluvia_prob'      => isset($lluviaItem['value']) && is_numeric($lluviaItem['value']) ? (int) $lluviaItem['value'] : null,
        ];
    }

    /**
     * Extrae la previsión diaria desde AEMET diaria limitada al número de días del plan.
     *
     * @return array<string, array<string, mixed>>|null
     */
    private function extraerDiasAemet(?array $diaria, int $diasPermitidos): ?array
    {
        $dias = $diaria[0]['prediccion']['dia'] ?? null;
        if (! is_array($dias) || $dias === []) {
            return null;
        }

        $resultado = [];
        foreach (array_slice($dias, 0, $diasPermitidos) as $dia) {
            $fecha = substr((string) ($dia['fecha'] ?? ''), 0, 10);
            if ($fecha === '') {
                continue;
            }

            $cielo = $this->primerValorConDescripcion($dia['estadoCielo'] ?? []);
            $lluvia = $this->maximoValorNumerico($dia['probPrecipitacion'] ?? []);
            $viento = $this->vientoRepresentativo($dia['viento'] ?? []);

            $resultado[$fecha] = [
                'temp_min'         => isset($dia['temperatura']['minima']) ? (int) round((float) $dia['temperatura']['minima']) : null,
                'temp_max'         => isset($dia['temperatura']['maxima']) ? (int) round((float) $dia['temperatura']['maxima']) : null,
                'estado_cielo'     => $cielo,
                'lluvia_prob'      => $lluvia,
                'viento_velocidad' => $viento['velocidad'],
                'viento_direccion' => $viento['direccion'],
            ];
        }

        return $resultado;
    }

    /**
     * Consulta Open-Meteo Forecast (respaldo automático de tiempo + presión atmosférica).
     *
     * @return array<string, mixed>|null
     */
    private function obtenerOpenMeteoForecast(float $lat, float $lng, int $diasPermitidos): ?array
    {
        $latKey = number_format($lat, 2, '.', '');
        $lngKey = number_format($lng, 2, '.', '');

        $json = Cache::remember("meteo:forecast:{$latKey}:{$lngKey}:{$diasPermitidos}", now()->addMinutes(30), function () use ($lat, $lng, $diasPermitidos) {
            try {
                $resp = Http::timeout(6)->get(self::OPEN_METEO_FORECAST, [
                    'latitude'      => $lat,
                    'longitude'     => $lng,
                    'current'       => 'temperature_2m,relative_humidity_2m,pressure_msl,wind_speed_10m,wind_direction_10m,weather_code',
                    'hourly'        => 'precipitation_probability',
                    'daily'         => 'weather_code,temperature_2m_max,temperature_2m_min,wind_speed_10m_max,wind_direction_10m_dominant,precipitation_probability_max',
                    'timezone'      => 'Europe/Madrid',
                    'forecast_days' => $diasPermitidos,
                ]);

                return $resp->ok() ? $resp->json() : null;
            } catch (\Throwable) {
                return null;
            }
        });

        if (! is_array($json) || ! isset($json['current'])) {
            return null;
        }

        $current = $json['current'];
        $lluviaActual = null;
        if (isset($json['hourly']['time'], $json['hourly']['precipitation_probability'])) {
            $horaActualIso = CarbonImmutable::now('Europe/Madrid')->format('Y-m-d\TH:00');
            $idx = array_search($horaActualIso, $json['hourly']['time'], true);
            if ($idx !== false && isset($json['hourly']['precipitation_probability'][$idx])) {
                $lluviaActual = (int) $json['hourly']['precipitation_probability'][$idx];
            }
        }

        $dias = [];
        $fechas = $json['daily']['time'] ?? [];
        foreach ($fechas as $i => $fecha) {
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
                'humedad'          => isset($current['relative_humidity_2m']) ? (int) round((float) $current['relative_humidity_2m']) : null,
                'presion'          => isset($current['pressure_msl']) ? (int) round((float) $current['pressure_msl']) : null,
                'lluvia_prob'      => $lluviaActual,
            ],
            'dias' => $dias,
        ];
    }

    /**
     * Consulta oleaje (altura, periodo, dirección y temperatura del agua) con Open-Meteo Marine.
     *
     * @return array<string, mixed>|null
     */
    private function obtenerOleajeMarino(float $lat, float $lng, int $diasPermitidos): ?array
    {
        $latKey = number_format($lat, 2, '.', '');
        $lngKey = number_format($lng, 2, '.', '');

        $json = Cache::remember("meteo:marine:{$latKey}:{$lngKey}:{$diasPermitidos}", now()->addMinutes(30), function () use ($lat, $lng, $diasPermitidos) {
            try {
                $resp = Http::timeout(6)->get(self::OPEN_METEO_MARINE, [
                    'latitude'      => $lat,
                    'longitude'     => $lng,
                    'current'       => 'wave_height,wave_direction,wave_period,sea_surface_temperature',
                    'daily'         => 'wave_height_max,wave_period_max',
                    'timezone'      => 'Europe/Madrid',
                    'forecast_days' => $diasPermitidos,
                ]);

                return $resp->ok() ? $resp->json() : null;
            } catch (\Throwable) {
                return null;
            }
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
    private function obtenerMareasIhm(float $lat, float $lng, string $fechaCompacta, string $fechaIso): ?array
    {
        $estacion = $this->buscarEstacionMareaCercana($lat, $lng);
        if (! $estacion) {
            return null;
        }

        $idPuerto = $estacion['id'];
        $cacheKey = "ideihm:marea:v2:{$idPuerto}:{$fechaCompacta}";
        $respuesta = Cache::get($cacheKey);

        if (! is_array($respuesta)) {
            $respuesta = $this->peticionIhm([
                'request' => 'gettide',
                'id'      => $idPuerto,
                'format'  => 'json',
                'date'    => $fechaCompacta,
            ]);

            if (is_array($respuesta)) {
                Cache::put($cacheKey, $respuesta, now()->addHours(6));
            }
        }

        $mareasNode = $respuesta['mareas'] ?? $respuesta;
        $datosDia = $this->extraerMareasDia($mareasNode, $fechaIso);

        // Respaldo con consulta mensual si la consulta por fecha concreta no devolvió datos
        if (! is_array($datosDia)) {
            $mes = substr($fechaCompacta, 0, 6);
            $cacheMesKey = "ideihm:marea:mes:v2:{$idPuerto}:{$mes}";
            $respMes = Cache::get($cacheMesKey);

            if (! is_array($respMes)) {
                $respMes = $this->peticionIhm([
                    'request' => 'gettide',
                    'id'      => $idPuerto,
                    'format'  => 'json',
                    'month'   => $mes,
                ]);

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

        // Si solo hay un evento la API puede devolver un objeto asociativo en vez de lista
        if (isset($datosDia['hora'])) {
            $datosDia = [$datosDia];
        }

        $ahoraHora = CarbonImmutable::now('Europe/Madrid')->format('H:i');
        $esHoy = $fechaIso === CarbonImmutable::now('Europe/Madrid')->format('Y-m-d');
        $proximaMarcada = false;

        $eventos = [];
        foreach ($datosDia as $evento) {
            if (! is_array($evento)) {
                continue;
            }

            $hora = (string) ($evento['hora'] ?? '');
            $tipo = strtolower((string) ($evento['tipo'] ?? ''));
            $altura = isset($evento['altura']) ? number_format((float) str_replace(',', '.', (string) $evento['altura']), 2, ',', '') : null;

            if ($hora === '' || $tipo === '') {
                continue;
            }

            $esProxima = false;
            if ($esHoy && ! $proximaMarcada && $hora >= $ahoraHora) {
                $esProxima = true;
                $proximaMarcada = true;
            }

            $eventos[] = [
                'tipo'       => $tipo === 'pleamar' ? 'Pleamar' : 'Bajamar',
                'hora'       => substr($hora, 0, 5),
                'altura'     => $altura ? "{$altura} m" : '—',
                'es_proxima' => $esProxima,
            ];
        }

        if ($eventos === []) {
            return null;
        }

        return [
            'puerto'  => $mareasNode['puerto'] ?? $estacion['puerto'],
            'fecha'   => $fechaIso,
            'eventos' => $eventos,
        ];
    }

    /**
     * Descarga y cachea el listado de estaciones mareográficas del IHM y devuelve la más cercana.
     *
     * @return array{id: string, puerto: string}|null
     */
    private function buscarEstacionMareaCercana(float $lat, float $lng): ?array
    {
        $cacheKey = 'ideihm:estaciones:v2';
        $estaciones = Cache::get($cacheKey);

        if (! is_array($estaciones) || $estaciones === []) {
            $lista = $this->peticionIhm([
                'request' => 'getlist',
                'format'  => 'json',
            ]);

            $estaciones = is_array($lista) ? $this->extraerEstacionesRecursivo($lista) : [];

            if ($estaciones !== []) {
                Cache::put($cacheKey, $estaciones, now()->addDays(7));
            }
        }

        if ($estaciones === []) {
            return null;
        }

        $mejor = null;
        $mejorDist = PHP_FLOAT_MAX;

        foreach ($estaciones as $item) {
            $dist = $this->distanciaKm($lat, $lng, $item['lat'], $item['lon']);
            if ($dist < $mejorDist) {
                $mejorDist = $dist;
                $mejor = [
                    'id'     => $item['id'],
                    'puerto' => $item['puerto'],
                ];
            }
        }

        return $mejor;
    }

    /**
     * Realiza una petición al API de IDEIHM con conversión UTF-8 y registro de fallos.
     *
     * @param array<string, string> $query
     * @return array<string, mixed>|null
     */
    private function peticionIhm(array $query): ?array
    {
        try {
            $resp = Http::timeout(8)
                ->withHeaders(['Accept' => 'application/json'])
                ->get(self::IDEIHM_BASE, $query);

            if (! $resp->ok()) {
                Log::warning('IDEIHM respondió con error HTTP', [
                    'status' => $resp->status(),
                    'query'  => $query,
                ]);

                return null;
            }

            $json = $this->decodificarJsonUtf8($resp);
            if (! is_array($json)) {
                Log::warning('IDEIHM devolvió un cuerpo no JSON', [
                    'query'   => $query,
                    'preview' => mb_substr($resp->body(), 0, 200),
                ]);

                return null;
            }

            return $json;
        } catch (\Throwable $e) {
            Log::warning('Error conectando con IDEIHM', [
                'query'   => $query,
                'mensaje' => $e->getMessage(),
            ]);

            return null;
        }
    }

    /**
     * Extrae la lista de eventos de marea de un día concreto desde distintas variantes del JSON IHM.
     *
     * @return array<int|string, mixed>|null
     */
    private function extraerMareasDia(mixed $mareasNode, string $fechaIso): ?array
    {
        if (! is_array($mareasNode)) {
            return null;
        }

        $datos = $mareasNode['datos'] ?? null;
        if (! is_array($datos)) {
            return null;
        }

        if (isset($datos['marea'])) {
            return is_array($datos['marea']) ? $datos['marea'] : null;
        }

        if (isset($datos[0]['fecha'])) {
            foreach ($datos as $dia) {
                if (($dia['fecha'] ?? null) === $fechaIso && isset($dia['marea']) && is_array($dia['marea'])) {
                    return $dia['marea'];
                }
            }
        }

        return $datos[0]['marea'] ?? null;
    }

    /**
     * Recorre la respuesta de getlist buscando cualquier nodo que represente una estación mareográfica.
     *
     * @param array<int|string, mixed> $nodo
     * @return array<int, array{id: string, puerto: string, lat: float, lon: float}>
     */
    private function extraerEstacionesRecursivo(array $nodo): array
    {
        $latEst = $nodo['lat'] ?? $nodo['latitud'] ?? null;
        $lngEst = $nodo['lon'] ?? $nodo['lng'] ?? $nodo['longitud'] ?? null;
        $idEst = $nodo['id'] ?? $nodo['codigo'] ?? null;
        $nombreEst = $nodo['puerto'] ?? $nodo['nombre'] ?? null;

        if (is_numeric($latEst) && is_numeric($lngEst) && $idEst !== null && $nombreEst !== null) {
            return [[
                'id'     => (string) $idEst,
                'puerto' => (string) $nombreEst,
                'lat'    => (float) $latEst,
                'lon'    => (float) $lngEst,
            ]];
        }

        $encontradas = [];
        foreach ($nodo as $hijo) {
            if (is_array($hijo)) {
                foreach ($this->extraerEstacionesRecursivo($hijo) as $est) {
                    $encontradas[] = $est;
                }
            }
        }

        return $encontradas;
    }

    /**
     * Combina la lectura actual priorizando AEMET y completando con Open-Meteo y oleaje marino.
     *
     * @return array<string, mixed>
     */
    private function combinarActual(?array $aemetActual, ?array $openActual, ?array $oleajeActual, ?string $municipio): array
    {
        return [
            'municipio'        => $municipio,
            'temperatura'      => $aemetActual['temperatura'] ?? $openActual['temperatura'] ?? null,
            'estado_cielo'     => $aemetActual['estado_cielo'] ?? $openActual['estado_cielo'] ?? null,
            'viento_velocidad' => $aemetActual['viento_velocidad'] ?? $openActual['viento_velocidad'] ?? null,
            'viento_direccion' => $aemetActual['viento_direccion'] ?? $openActual['viento_direccion'] ?? null,
            'racha_max'        => $aemetActual['racha_max'] ?? null,
            'humedad'          => $aemetActual['humedad'] ?? $openActual['humedad'] ?? null,
            'presion'          => $openActual['presion'] ?? null,
            'lluvia_prob'      => $aemetActual['lluvia_prob'] ?? $openActual['lluvia_prob'] ?? null,
            'olas_altura'      => $oleajeActual['olas_altura'] ?? null,
            'olas_periodo'     => $oleajeActual['olas_periodo'] ?? null,
            'olas_direccion'   => $oleajeActual['olas_direccion'] ?? null,
            'agua_temperatura' => $oleajeActual['agua_temperatura'] ?? null,
        ];
    }

    /**
     * Genera la lista ordenada de días de previsión (2 días gratis / 7 días Premium).
     *
     * @return array<int, array<string, mixed>>
     */
    private function combinarPrevisionDias(
        ?array $aemetDias,
        ?array $openDias,
        ?array $oleajeDias,
        CarbonImmutable $hoy,
        int $diasPermitidos
    ): array {
        $nombresCortos = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
        $resultado = [];

        for ($i = 0; $i < $diasPermitidos; $i++) {
            $fechaObj = $hoy->addDays($i);
            $fecha = $fechaObj->format('Y-m-d');
            $aemetDia = $aemetDias[$fecha] ?? [];
            $openDia = $openDias[$fecha] ?? [];
            $oleajeDia = $oleajeDias[$fecha] ?? [];

            $etiqueta = match ($i) {
                0 => 'Hoy',
                1 => 'Mañana',
                default => $nombresCortos[$fechaObj->dayOfWeek] . ' ' . $fechaObj->format('d'),
            };

            $resultado[] = [
                'fecha'            => $fecha,
                'etiqueta'         => $etiqueta,
                'temp_min'         => $aemetDia['temp_min'] ?? $openDia['temp_min'] ?? null,
                'temp_max'         => $aemetDia['temp_max'] ?? $openDia['temp_max'] ?? null,
                'estado_cielo'     => $aemetDia['estado_cielo'] ?? $openDia['estado_cielo'] ?? null,
                'lluvia_prob'      => $aemetDia['lluvia_prob'] ?? $openDia['lluvia_prob'] ?? null,
                'viento_velocidad' => $aemetDia['viento_velocidad'] ?? $openDia['viento_velocidad'] ?? null,
                'viento_direccion' => $aemetDia['viento_direccion'] ?? $openDia['viento_direccion'] ?? null,
                'olas_max'         => $oleajeDia['olas_max'] ?? null,
                'olas_periodo'     => $oleajeDia['olas_periodo'] ?? null,
            ];
        }

        return $resultado;
    }

    /**
     * @param array<int, array<string, mixed>> $lista
     * @return array<string, mixed>|null
     */
    private function buscarPorPeriodoHora(array $lista, string $hora): ?array
    {
        foreach ($lista as $item) {
            if (($item['periodo'] ?? null) === $hora) {
                return $item;
            }
        }

        return $lista[0] ?? null;
    }

    /**
     * @param array<int, array<string, mixed>> $lista
     * @return array<string, mixed>|null
     */
    private function buscarPorPeriodoRango(array $lista, int $horaInt): ?array
    {
        foreach ($lista as $item) {
            $periodo = (string) ($item['periodo'] ?? '');
            if (preg_match('/^(\d{2})-(\d{2})$/', $periodo, $m)) {
                if ($horaInt >= (int) $m[1] && $horaInt < (int) $m[2]) {
                    return $item;
                }
            }
        }

        return $lista[0] ?? null;
    }

    /**
     * @param array<int, array<string, mixed>> $lista
     */
    private function primerValorConDescripcion(array $lista): ?string
    {
        foreach ($lista as $item) {
            if (! empty($item['descripcion'])) {
                return (string) $item['descripcion'];
            }
        }

        return null;
    }

    /**
     * @param array<int, array<string, mixed>> $lista
     */
    private function maximoValorNumerico(array $lista): ?int
    {
        $max = null;
        foreach ($lista as $item) {
            if (isset($item['value']) && is_numeric($item['value'])) {
                $val = (int) $item['value'];
                $max = $max === null ? $val : max($max, $val);
            }
        }

        return $max;
    }

    /**
     * @param array<int, array<string, mixed>> $lista
     * @return array{velocidad: int|null, direccion: string|null}
     */
    private function vientoRepresentativo(array $lista): array
    {
        $maxVel = null;
        $dir = null;

        foreach ($lista as $item) {
            if (isset($item['velocidad']) && is_numeric($item['velocidad'])) {
                $vel = (int) round((float) $item['velocidad']);
                if ($maxVel === null || $vel > $maxVel) {
                    $maxVel = $vel;
                    $dir = ! empty($item['direccion']) ? (string) $item['direccion'] : $dir;
                }
            }
        }

        return ['velocidad' => $maxVel, 'direccion' => $dir];
    }

    private function distanciaKm(float $lat1, float $lng1, float $lat2, float $lng2): float
    {
        $r = 6371.0;
        $dLat = deg2rad($lat2 - $lat1);
        $dLng = deg2rad($lng2 - $lng1);
        $a = sin($dLat / 2) ** 2 + cos(deg2rad($lat1)) * cos(deg2rad($lat2)) * sin($dLng / 2) ** 2;

        return 2 * $r * asin(min(1.0, sqrt($a)));
    }

    private function gradosACardinal(mixed $grados): ?string
    {
        if (! is_numeric($grados)) {
            return null;
        }

        $rumbos = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
        $idx = (int) round((((float) $grados) % 360) / 45) % 8;

        return $rumbos[$idx];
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
