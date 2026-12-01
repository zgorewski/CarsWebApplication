@echo off
rem Ustawia brakujace User Secrets Cars.API (Jwt:Key, Seed:AdminPassword) - odpowiednik ensure-secrets.sh
pushd "%~dp0.."
dotnet user-secrets list --project Cars.API | findstr /b /c:"Jwt:Key = " >nul || powershell -NoProfile -Command "dotnet user-secrets set Jwt:Key ([Convert]::ToBase64String((1..48 | %% { Get-Random -Maximum 256 }))) --project Cars.API"
dotnet user-secrets list --project Cars.API | findstr /b /c:"Seed:AdminPassword = " >nul || dotnet user-secrets set "Seed:AdminPassword" "Admin123!" --project Cars.API
popd
