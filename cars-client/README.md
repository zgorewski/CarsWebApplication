# Cars Client

Aplikacja React + TypeScript + Vite do zarządzania samochodami.

- **Lab 3** – widoki, routing, formularze (dane z json-server).
- **Lab 4** – komunikacja z prawdziwym **Cars.API** przez **Axios**, globalny stan UI w **Zustand**
  (wyszukiwanie, filtr ulubionych, ulubione zapisywane w `localStorage`).

## Uruchomienie

Wymagane: Node.js 22+ i .NET 9 SDK.

1. Backend (w katalogu głównym repozytorium): `dotnet run --project Cars.API` → http://localhost:5050
2. Frontend (w `cars-client`):
   ```bash
   npm install
   npm start      # http://localhost:5173
   ```

Skróty uruchamiające oba naraz: macOS – `run-mac.command` (prawy klik → Otwórz), Windows – `URUCHOM.bat`.

Adres API jest w konfiguracji środowiska – `.env.development`:

```
VITE_API_URL=http://localhost:5050/api
```

Cars.API ma włączony CORS dla `http://localhost:5173`.

## Struktura

```
src/
├── models/Car.ts               # interfejs Car, FuelType, BodyType
├── services/api.ts             # instancja Axios (baseURL z env) + interceptor błędów → ApiError
├── services/carService.ts      # getAll, getById, create, update, remove
├── store/useCarsUiStore.ts     # Zustand: searchTerm, showOnlyFavorites, favoriteIds (persist)
├── hooks/useCar.ts             # pobieranie jednego auta
├── components/                 # Layout, NavBar (licznik ulubionych), CarTable, CarForm, FavoriteButton, Feedback
└── pages/                      # HomePage, CarListPage, CarDetailsPage, CarCreatePage, CarEditPage, NotFoundPage
```

## Zustand – magazyn `useCarsUiStore`

| Stan | Opis | Persist |
|---|---|---|
| `searchTerm` | tekst wyszukiwania (marka/model) | nie |
| `showOnlyFavorites` | filtr „Tylko ulubione” | nie |
| `favoriteIds` | identyfikatory ulubionych samochodów | **tak** (`localStorage`, klucz `cars-ui`) |

Akcje: `setSearchTerm`, `setShowOnlyFavorites`, `toggleFavorite`, `removeFavorite`,
`syncFavorites` (po pobraniu listy usuwa z ulubionych samochody, których nie ma już w backendzie).
