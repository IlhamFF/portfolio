# Restore Bohlam Studio back to v1 snapshot
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$v1 = Join-Path $PSScriptRoot 'v1'

Copy-Item "$v1\index.html" "$root\index.html" -Force
Copy-Item "$v1\favicon.svg" "$root\favicon.svg" -Force
Copy-Item "$v1\vercel.json" "$root\vercel.json" -Force
Copy-Item "$v1\css\style.css" "$root\css\style.css" -Force
Copy-Item "$v1\js\data.js" "$root\js\data.js" -Force
Copy-Item "$v1\js\main.js" "$root\js\main.js" -Force

Write-Host "Restored Bohlam Studio to v1 successfully!" -ForegroundColor Green
