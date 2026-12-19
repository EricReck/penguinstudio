# Copia las webs desde sus carpetas de trabajo a web/ (estudio) y web/launcher/ (launcher).
# Uso: clic derecho -> "Ejecutar con PowerShell", o:  powershell -ExecutionPolicy Bypass -File .\sincronizar-webs.ps1
$ErrorActionPreference = 'Stop'
$repo = $PSScriptRoot
$studio = 'F:\penguin studio\web'
$launcher = 'F:\penguin studio\launcher\zest-client-pro\weblauncher'

$web = Join-Path $repo 'web'
if (Test-Path $web) { Remove-Item $web -Recurse -Force }
New-Item -ItemType Directory -Path $web | Out-Null
Copy-Item (Join-Path $studio '*') $web -Recurse -Force
$launcherTarget = Join-Path $web 'launcher'
New-Item -ItemType Directory -Path $launcherTarget -Force | Out-Null
Copy-Item (Join-Path $launcher '*') $launcherTarget -Recurse -Force
New-Item -ItemType File -Path (Join-Path $web '.nojekyll') -Force | Out-Null
Write-Host "Webs copiadas en $web" -ForegroundColor Green
Write-Host 'Ahora: git add web; git commit -m "Actualizar web"; git push'
