# Script para compilar e empaquetar Fisherman listo para produción (fisherman-produccion.zip)
# Execución dende a raíz do repositorio: .\preparar-produccion.ps1

param(
    [switch]$ReinstalarNpm
)

$ErrorActionPreference = 'Stop'

$raiz = $PSScriptRoot
$orixe = Join-Path $raiz 'fisherman'
$temporal = Join-Path $raiz '.tmp-produccion'
$destinoZip = Join-Path $raiz 'fisherman-produccion.zip'

if (-not (Test-Path $orixe)) {
    Write-Error "Non se atopou o cartafol 'fisherman' en $raiz"
}

Write-Host '1. Compilando o frontend para produción (npm run build)...' -ForegroundColor Cyan
Push-Location $orixe
try {
    if ($ReinstalarNpm -or -not (Test-Path (Join-Path $orixe 'node_modules'))) {
        if (Test-Path (Join-Path $orixe 'public\hot')) {
            Write-Warning 'Detectouse public\hot activo. Se tes "npm run dev" aberto, péchao antes de reinstalar node_modules.'
        }
        npm ci
        if ($LASTEXITCODE -ne 0) { throw 'Fallo en npm ci' }
    } elseif (-not (Test-Path (Join-Path $orixe 'node_modules\.bin\vp.cmd'))) {
        Write-Host 'Reparando dependencias npm incompletas (npm install)...' -ForegroundColor Yellow
        npm install
        if ($LASTEXITCODE -ne 0) { throw 'Fallo en npm install' }
    }

    npm run build
    if ($LASTEXITCODE -ne 0) { throw 'Fallo en npm run build' }
} finally {
    Pop-Location
}

Write-Host '2. Preparando os ficheiros compilados sen dependencias de desenvolvemento...' -ForegroundColor Cyan
if (Test-Path $temporal) {
    Remove-Item $temporal -Recurse -Force
}
New-Item -ItemType Directory -Path $temporal | Out-Null

# Copiar o proxecto excluíndo cartafoles e ficheiros de desenvolvemento
$excluirDirs = @(
    (Join-Path $orixe 'node_modules'),
    (Join-Path $orixe 'vendor'),
    (Join-Path $orixe 'tests'),
    (Join-Path $orixe '.git'),
    (Join-Path $orixe '.phpunit.cache'),
    (Join-Path $orixe 'public\storage'),
    (Join-Path $orixe 'storage\logs'),
    (Join-Path $orixe 'storage\framework\cache'),
    (Join-Path $orixe 'storage\framework\sessions'),
    (Join-Path $orixe 'storage\framework\views')
)

robocopy $orixe $temporal /E /XD $excluirDirs /XF .env .env.backup .env.production hot fonts-manifest.dev.json *.log | Out-Null
if ($LASTEXITCODE -ge 8) {
    Write-Error "Erro copiando ficheiros (robocopy exit code $LASTEXITCODE)"
}

# Asegurar a estrutura de cartafoles baleiros necesarios en storage/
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

Write-Host '3. Instalando dependencias PHP de produción na copia temporal (composer install --no-dev)...' -ForegroundColor Cyan
Push-Location $temporal
try {
    composer install --no-dev --optimize-autoloader --no-interaction
    if ($LASTEXITCODE -ne 0) { throw 'Fallo en composer install' }
} finally {
    Pop-Location
}

Write-Host '4. Xerando fisherman-produccion.zip...' -ForegroundColor Cyan
if (Test-Path $destinoZip) {
    Remove-Item $destinoZip -Force
}
Compress-Archive -Path (Join-Path $temporal '*') -DestinationPath $destinoZip -CompressionLevel Optimal

Remove-Item $temporal -Recurse -Force

Write-Host "Listo: xerado $destinoZip con public\build compilado e vendor de produción (sen node_modules)." -ForegroundColor Green
