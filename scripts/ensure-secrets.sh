#!/bin/bash
# Ustawia brakujące User Secrets dla Cars.API (tylko środowisko deweloperskie):
#   Jwt:Key             – losowy klucz podpisu JWT
#   Seed:AdminPassword  – hasło konta admin@cars.local tworzonego przy starcie
# Istniejących wartości nie zmienia. SMTP (Smtp:Host, Smtp:User, Smtp:Password) ustaw ręcznie, jeśli chcesz wysyłać prawdziwe e-maile.
cd "$(dirname "$0")/.."
SECRETS=$(dotnet user-secrets list --project Cars.API 2>/dev/null)
if ! grep -q "^Jwt:Key = " <<< "$SECRETS"; then
  dotnet user-secrets set "Jwt:Key" "$(openssl rand -base64 48)" --project Cars.API >/dev/null && echo "User Secrets: ustawiono Jwt:Key"
fi
if ! grep -q "^Seed:AdminPassword = " <<< "$SECRETS"; then
  dotnet user-secrets set "Seed:AdminPassword" "Admin123!" --project Cars.API >/dev/null && echo "User Secrets: ustawiono Seed:AdminPassword (admin@cars.local / Admin123!)"
fi
