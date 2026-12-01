#!/bin/bash
# Dwuklik w Finderze: uruchamia backend Cars.API (port 5050) i frontend Cars Client (port 5173).
cd "$(dirname "$0")"
export PATH="$PATH:/usr/local/share/dotnet:$HOME/.dotnet:/usr/local/bin:/opt/homebrew/bin"

if ! command -v node >/dev/null 2>&1; then
  echo "Brak Node.js. Zainstaluj wersję LTS: https://nodejs.org"; open "https://nodejs.org"
  read -n 1 -s -r -p "Po instalacji uruchom ten plik ponownie..."; exit 1
fi
if ! command -v dotnet >/dev/null 2>&1; then
  echo "Brak .NET SDK 9. Pobierz: https://dotnet.microsoft.com/download/dotnet/9.0"; open "https://dotnet.microsoft.com/download/dotnet/9.0"
  read -n 1 -s -r -p "Po instalacji uruchom ten plik ponownie..."; exit 1
fi

echo "Start Cars.API (http://localhost:5050) ..."
../scripts/ensure-secrets.sh
dotnet run --project ../Cars.API --launch-profile http > ../api.log 2>&1 &
API_PID=$!
trap 'kill $API_PID 2>/dev/null' EXIT

[ -d node_modules ] || npm install
echo "Frontend: http://localhost:5173   (Ctrl+C zatrzymuje oba)"
npm start
