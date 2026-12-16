$ErrorActionPreference = 'Continue'
$envFile = Join-Path $PSScriptRoot '..\.env'
if (-not (Test-Path $envFile)) { $envFile = Join-Path $PSScriptRoot '..\..\..\.env' }
if (Test-Path $envFile) {
  Get-Content $envFile | ForEach-Object {
    if ($_ -match '^([A-Za-z_][A-Za-z0-9_]*)=(.*)$') {
      Set-Item -Path ("Env:" + $Matches[1]) -Value $Matches[2]
    }
  }
}
if (-not $env:DATABASE_URL) {
  # fallback dummy so schema validate (offline) works without a live DB
  $env:DATABASE_URL = 'postgresql://user:pass@localhost:5432/db'
}
if (-not $env:DIRECT_URL) { $env:DIRECT_URL = $env:DATABASE_URL }
Set-Location (Join-Path $PSScriptRoot '..')
Write-Host '--- prisma validate ---'
& .\node_modules\.bin\prisma.cmd validate 2>&1 | Select-Object -Last 8
Write-Host '--- prisma generate ---'
& .\node_modules\.bin\prisma.cmd generate 2>&1 | Select-Object -Last 5
