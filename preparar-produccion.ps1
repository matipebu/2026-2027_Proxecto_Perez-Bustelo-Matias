# Script para compilar y empaquetar Fisherman listo para producción (fisherman-produccion.zip)
# Ejecución desde la raíz del repositorio: .\preparar-produccion.ps1

param(
    [switch]$ReinstalarNpm
)

$ErrorActionPreference = 'Stop'

$raiz = $PSScriptRoot
$origen = Join-Path $raiz 'fisherman'
$temporal = Join-Path $raiz '.tmp-produccion'
$destinoZip = Join-Path $raiz 'fisherman-produccion.zip'

if (-not (Test-Path $origen)) {
    Write-Error "No se encontró la carpeta 'fisherman' en $raiz"
}

Write-Host '1. Compilando el frontend para producción (npm run build)...' -ForegroundColor Cyan
Push-Location $origen
try {
    if ($ReinstalarNpm -or -not (Test-Path (Join-Path $origen 'node_modules'))) {
        if (Test-Path (Join-Path $origen 'public\hot')) {
            Write-Warning 'Se detectó public\hot activo. Si tienes "npm run dev" abierto, ciérralo antes de reinstalar node_modules.'
        }
        npm ci
        if ($LASTEXITCODE -ne 0) { throw 'Fallo en npm ci' }
    } elseif (-not (Test-Path (Join-Path $origen 'node_modules\.bin\vp.cmd'))) {
        Write-Host 'Reparando dependencias npm incompletas (npm install)...' -ForegroundColor Yellow
        npm install
        if ($LASTEXITCODE -ne 0) { throw 'Fallo en npm install' }
    }

    npm run build
    if ($LASTEXITCODE -ne 0) { throw 'Fallo en npm run build' }
} finally {
    Pop-Location
}

Write-Host '2. Preparando los archivos compilados sin dependencias de desarrollo...' -ForegroundColor Cyan
if (Test-Path $temporal) {
    Remove-Item $temporal -Recurse -Force
}
New-Item -ItemType Directory -Path $temporal | Out-Null

# Copiar el proyecto excluyendo carpetas y archivos de desarrollo
$excluirDirs = @(
    (Join-Path $origen 'node_modules'),
    (Join-Path $origen 'vendor'),
    (Join-Path $origen 'tests'),
    (Join-Path $origen '.git'),
    (Join-Path $origen '.phpunit.cache'),
    (Join-Path $origen 'public\storage'),
    (Join-Path $origen 'storage\logs'),
    (Join-Path $origen 'storage\framework\cache'),
    (Join-Path $origen 'storage\framework\sessions'),
    (Join-Path $origen 'storage\framework\views')
)

robocopy $origen $temporal /E /XD $excluirDirs /XF .env .env.backup .env.production hot fonts-manifest.dev.json *.log | Out-Null
if ($LASTEXITCODE -ge 8) {
    Write-Error "Error copiando archivos (robocopy exit code $LASTEXITCODE)"
}

# Asegurar la estructura de carpetas vacías necesarias en storage/
$storageDirs = @(
    'storage\app\public',
    'storage\framework\cache\data',
    'storage\framework\sessions',
    'storage\framework\views',
    'storage\logs'
)
foreach ($dir in $storageDirs) {
    $rutaDir = Join-Path $temporal $dir
    if (-not (Test-Path $rutaDir)) {
        New-Item -ItemType Directory -Path $rutaDir -Force | Out-Null
    }
}

Write-Host '3. Instalando dependencias PHP de producción en la copia temporal (composer install --no-dev)...' -ForegroundColor Cyan
Push-Location $temporal
try {
    composer install --no-dev --optimize-autoloader --no-interaction
    if ($LASTEXITCODE -ne 0) { throw 'Fallo en composer install' }
} finally {
    Pop-Location
}

Write-Host '4. Generando fisherman-produccion.zip...' -ForegroundColor Cyan
if (Test-Path $destinoZip) {
    Remove-Item $destinoZip -Force
}
Compress-Archive -Path (Join-Path $temporal '*') -DestinationPath $destinoZip -CompressionLevel Optimal

Remove-Item $temporal -Recurse -Force

Write-Host "Listo: generado $destinoZip con public\build compilado y vendor de producción (sin node_modules)." -ForegroundColor Green
