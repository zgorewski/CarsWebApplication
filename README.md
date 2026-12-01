# CarsWebApplication

REST API dla samochodów: ASP.NET Core Web API (.NET 9) + EF Core + SQLite + MediatR + FluentValidation.

- **Lab 1** – szkielet API, EF Core, migracja, Seed, CRUD w kontrolerze.
- **Lab 2** – CRUD przeniesiony do `Cars.Application` (MediatR), walidacja FluentValidation, 400 dla błędnych danych.
- **Lab 3** – frontend [`cars-client/`](cars-client/) w React + TypeScript + Vite (dane z json-server).
- **Lab 4** – frontend połączony z Cars.API przez Axios, stan UI w Zustand (ulubione, wyszukiwanie); CORS w API.
- **Lab 5** – konta użytkowników: ASP.NET Core Identity, JWT, role User/Admin, potwierdzanie e-mail, reset hasła, User Secrets;
  w React logowanie/rejestracja, ochrona tras, JWT w żądaniach, ulubione osobno dla każdego użytkownika.
- **Lab 6** – relacje EF Core: zdjęcia (1:N) i wyposażenie (N:M), migracja z danymi początkowymi, DTO + mapper,
  endpointy wyposażenia, upload zdjęć (multipart/form-data → `wwwroot/uploads/cars`), usuwanie zdjęć tylko dla Admina.

## Struktura

| Projekt | Co robi | Zależy od |
|---|---|---|
| `Cars.Domain` | klasa `Car` + enumy `FuelType`, `BodyType` | nic |
| `Cars.Application` | handlery MediatR (`Cars/`), walidatory (`Validators/`), `ValidationBehavior` (`Core/`) | Domain, Infrastructure |
| `Cars.Infrastructure` | `DataContext` (EF Core ↔ SQLite), migracje, `Seed` | Domain |
| `Cars.API` | `CarsController` (tylko `mediator.Send`), middleware błędów walidacji, `Program.cs` | Application, Infrastructure |

Przepływ: żądanie HTTP → `CarsController` → `IMediator.Send(...)` → `ValidationBehavior` (FluentValidation)
→ handler w `Cars.Application/Cars` → `DataContext` → `cars.db`.

Handlery w `Cars.Application/Cars`: `GetCarList`, `Details`, `Create`, `Edit`, `Delete`.

## Uruchomienie

Wymagane .NET 9 SDK.

```bash
dotnet run --project Cars.API
```

macOS: dwuklik `run-mac.command` (przy pierwszym uruchomieniu: prawy klik → Otwórz).
Port to **5050**, bo na macOS port 5000 zajmuje AirPlay Receiver.

Przy starcie aplikacja sama stosuje migracje (`cars.db`) i dodaje dane startowe.
Swagger: http://localhost:5050/swagger

## Endpointy

| Metoda | URL | Kody |
|---|---|---|
| GET | `/api/cars` | 200 |
| GET | `/api/cars/{id}` | 200, 404 |
| POST | `/api/cars` | 201, 400 |
| PUT | `/api/cars/{id}` | 204, 400, 404 |
| DELETE | `/api/cars/{id}` | 204, 404 |

## Walidacja (POST, PUT)

| Pole | Reguła |
|---|---|
| `Brand`, `Model` | niepuste |
| `DoorsNumber` | 2–5 |
| `LuggageCapacity` | ≥ 0 |
| `EngineCapacity` | > 0 |
| `ProductionDate` | nie z przyszłości |
| `AverageFuelConsumption` | > 0 |

Błąd walidacji → `400 Bad Request` z listą błędów per pole (`ValidationProblemDetails`).

## Testy – Postman

Postman → **Import** → `Cars.postman_collection.json` → prawy klik na kolekcji **Cars API** → **Run**.

Folder `Cars`: GET All Cars, GET Car By Id, POST Create Car, PUT Update Car, DELETE Car,
GET Car By Id – Not Found, POST Create Car – Validation Error. Id ustawiają się same, każde żądanie ma testy kodów HTTP.

![Postman Collection Runner – 17/17 PASS](docs/lab2-postman-run.png)

## Konta użytkowników (Lab 5)

Sekrety (tylko środowisko deweloperskie) trzymane są w **User Secrets** projektu `Cars.API`:

```bash
./scripts/ensure-secrets.sh          # ustawia brakujące: Jwt:Key (losowy), Seed:AdminPassword
dotnet user-secrets set "Smtp:Host" "smtp.example.com" --project Cars.API   # opcjonalnie: prawdziwy SMTP
dotnet user-secrets set "Smtp:User" "..." --project Cars.API
dotnet user-secrets set "Smtp:Password" "..." --project Cars.API
```

- Konto administratora tworzone przy starcie: `admin@cars.local` / wartość `Seed:AdminPassword` (domyślnie `Admin123!`).
- Bez konfiguracji SMTP e-maile (link aktywacyjny, reset hasła) trafiają do **skrzynki deweloperskiej**:
  `GET /api/dev/emails` i strona `/dev/mailbox` w aplikacji React (ikona ✉ w menu) – tylko w Development.

| Metoda | URL | Opis |
|---|---|---|
| POST | `/api/account/register` | rejestracja (rola User) + e-mail z linkiem aktywacyjnym |
| POST | `/api/account/confirm-email` | potwierdzenie adresu (`userId`, `token`) |
| POST | `/api/account/resend-confirmation` | ponowne wysłanie linku |
| POST | `/api/account/login` | JWT (`token`, `expiresAt`, `user`); 401 złe dane, 403 niepotwierdzony e-mail |
| GET | `/api/account/me` | dane zalogowanego użytkownika (wymaga JWT) |
| POST | `/api/account/forgot-password` | e-mail z linkiem do zmiany hasła |
| POST | `/api/account/reset-password` | ustawienie nowego hasła (`email`, `token`, `newPassword`) |

Autoryzacja: wszystkie `/api/cars` wymagają JWT; `DELETE /api/cars/{id}` – tylko rola **Admin**.

## Testy automatyczne (macOS)

`tests/lab5-test.command` (prawy klik → Otwórz): migracja, build, Cars.API na testowej bazie `cars-test.db`,
testy API kolekcją Postmana przez **newman** (`tests/lab5/Cars.Lab5.postman_collection.json` – można też zaimportować do Postmana)
oraz scenariusz E2E w przeglądarce (**Playwright** + Google Chrome, `tests/e2e/lab5.mjs`). Wyniki: `tests/output/lab5/`.

## Zdjęcia i wyposażenie (Lab 6)

Model: `Car` 1:N `Photo` (kaskadowe usuwanie), `Car` N:M `Equipment` (tabela `CarEquipment` tworzona przez EF Core bez jawnej encji).
Migracja `AddPhotosAndEquipment` dodaje tabele i 8 elementów wyposażenia (ABS, ESP, Klimatyzacja, Tempomat, Kamera cofania, ...).
API zwraca `CarDto` (z `photos`, `equipment`, `mainPhotoUrl`) – mapper `Cars.Application/Mappers/CarMapper.cs`.

| Metoda | URL | Opis |
|---|---|---|
| GET | `/api/equipment` | lista dostępnego wyposażenia |
| PUT | `/api/cars/{id}/equipment` | zastąpienie wyposażenia: `{ "equipmentIds": [1, 2, 3] }` → 200 + `CarDto` |
| POST | `/api/cars/{id}/photos` | upload `multipart/form-data` (pole `file`): JPEG/PNG/WEBP, max 5 MB, sprawdzana sygnatura pliku → 201 |
| PUT | `/api/cars/{id}/photos/{photoId}/main` | ustawienie zdjęcia głównego |
| DELETE | `/api/cars/{id}/photos/{photoId}` | usunięcie zdjęcia i pliku – tylko **Admin** |

Pliki trafiają do `Cars.API/wwwroot/uploads/cars` (publicznie pod `/uploads/cars/...`), w bazie metadane i URL.
Pierwsze zdjęcie samochodu jest automatycznie główne; po usunięciu głównego główne staje się najstarsze z pozostałych.
Testy: `tests/lab6-test.command` (kolekcja `tests/lab6/Cars.Lab6.postman_collection.json`, pliki w `tests/lab6/assets`).

