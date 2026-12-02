# Script para compilar e empaquetar Fisherman listo para produción (fisherman-produccion.zip)
# Execución dende a raíz do repositorio: .\preparar-produccion.ps1

$ErrorActionPreference = 'Stop'

$raiz = $PSScriptRoot
$orixe = Join-Path $raiz 'fisherman'
$temporal = Join-Path $raiz '.tmp-produccion'
$destinoZip = Join-Path $raiz 'fisherman-produccion.zip'

if (-not (Test-Path $orixe)) {
    Write-Error "Non se atopou o cartafol 'fisherman' en $raiz"
}

Write-Host '1. Compilando o frontend para produción (npm ci + npm run build)...' -ForegroundColor Cyan
Push-Location $orixe
try {
    npm ci
    if ($LASTEXITCODE -ne 0) { throw 'Fallo en npm ci' }

    npm run build
    if ($LASTEXITCODE -ne 0) { throw 'Fallo en npm run build' }

    Write-Host '2. Instalando dependencias PHP de produción (composer install --no-dev)...' -ForegroundColor Cyan
    composer install --no-dev --optimize-autoloader
    if ($LASTEXITCODE -ne 0) { throw 'Fallo en composer install' }
} finally {
    Pop-Location
}

Write-Host '3. Preparando os ficheiros compilados sen dependencias de desenvolvemento...' -ForegroundColor Cyan
if (Test-Path $temporal) {
    Remove-Item $temporal -Recurse -Force
}
New-Item -ItemType Directory -Path $temporal | Out-Null

# Copiar o proxecto excluíndo cartafoles e ficheiros de desenvolvemento
$excluirDirs = @(
    'node_modules',
    'tests',
    '.git',
    '.phpunit.cache',
    'public\storage',
    'storage\logs',
    'storage\framework\cache',
    'storage\framework\sessions',
    'storage\framework\views'
)

robocopy $orixe $temporal /E /XD $excluirDirs /XF .env .env.backup .env.production public\hot public\fonts-manifest.dev.json *.log | Out-Null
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

# Eliminar public/hot se existise
$hotFile = Join-Path $temporal 'public\hot'
if (Test-Path $hotFile) {
    Remove-Item $hotFile -Force
}

Write-Host '4. Xerando fisherman-produccion.zip...' -ForegroundColor Cyan
if (Test-Path $destinoZip) {
    Remove-Item $destinoZip -Force
}
Compress-Archive -Path (Join-Path $temporal '*') -DestinationPath $destinoZip -CompressionLevel Optimal

Remove-Item $temporal -Recurse -Force

Write-Host "Listo: xerado $destinoZip con public\build compilado e sen node_modules." -ForegroundColor Green
Write-Host 'Lembra restaurar as dependencias de desenvolvemento en fisherman/ con: composer install' -ForegroundColor Yellow
