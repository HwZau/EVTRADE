$backendPath = Resolve-Path "..\EVTrade.API\EVTrade.API"
Write-Host "Starting backend at $backendPath..."
Start-Process -FilePath "dotnet" -ArgumentList "run" -WorkingDirectory $backendPath -NoNewWindow

Write-Host "Starting frontend..."
npm run dev