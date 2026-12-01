// Lab 6 – podgląd w przeglądarce danych przygotowanych przez kolekcję newmana: szczegóły samochodu ze zdjęciami
// i wyposażeniem, zwrócony URL zdjęcia oraz nowe endpointy w Swaggerze. Uruchamiane przez tests/lab6-test.command.
import { API, APP, assert, run } from './helpers.mjs';

const OUT = process.argv[2] ?? './out';
const ADMIN = { email: process.env.ADMIN_EMAIL ?? 'admin@cars.local', password: process.env.ADMIN_PASSWORD ?? '' };
let car;

await run('Lab 6 – zdjęcia i wyposażenie samochodów', OUT, [
  ['Logowanie (Admin)', async ({ page }) => {
    await page.goto(`${APP}/login`);
    await page.fill('#email', ADMIN.email);
    await page.fill('#password', ADMIN.password);
    await page.getByRole('button', { name: 'Zaloguj' }).click();
    await page.waitForURL('**/cars');
  }],

  ['GET /api/cars z JWT – samochód ze zdjęciami i wyposażeniem', async ({ page }) => {
    const cars = await page.evaluate(async (api) => {
      const { state } = JSON.parse(localStorage.getItem('cars-auth'));
      const res = await fetch(`${api}/cars`, { headers: { Authorization: `Bearer ${state.token}` } });
      return res.json();
    }, API);
    car = cars.find((c) => c.photos.length > 0 && c.equipment.length > 0);
    assert(car, 'Brak samochodu ze zdjęciami i wyposażeniem (czy kolekcja newmana się wykonała?)');
  }],

  ['Szczegóły samochodu: galeria zdjęć i wyposażenie', async ({ page, shot }) => {
    await page.goto(`${APP}/cars/${car.id}`);
    await page.getByTestId('car-photos').locator('img').first().waitFor();
    await page.waitForFunction(() => [...document.querySelectorAll('[data-testid=car-photos] img')].every((i) => i.complete && i.naturalWidth > 0));
    const text = await page.locator('.details').innerText();
    for (const e of car.equipment) assert(text.includes(e.name), `Brak wyposażenia: ${e.name}`);
    await shot('01_car_details_photos');
  }],

  ['Zwrócony URL zdjęcia otwiera się w przeglądarce', async ({ page, shot }) => {
    const res = await page.goto(car.mainPhotoUrl);
    assert(res.status() === 200, `Status ${res.status()}`);
    assert(res.headers()['content-type'].startsWith('image/'), 'To nie jest obraz');
    await shot('02_photo_url');
  }],

  ['Swagger: endpointy wyposażenia i zdjęć', async ({ page, shot }) => {
    await page.goto('http://localhost:5050/swagger/index.html');
    // Swagger UI wstawia w ścieżki znaki łamania wiersza – szukamy po atrybucie data-path
    // (ścieżki z [controller] w Swaggerze mają wielkie litery: /api/Cars, /api/Equipment)
    await page.locator('[data-path="/api/Cars/{id}/photos/{photoId}"]').first().waitFor();
    await page.locator('[data-path="/api/Equipment"]').first().waitFor();
    await shot('03_swagger');
  }],
]);
