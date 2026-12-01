// Lab 5 – scenariusz end-to-end w przeglądarce: rejestracja → potwierdzenie → logowanie (JWT) → role → ulubione per użytkownik
// → wygasły / niepoprawny token → reset hasła. Uruchamiane przez tests/lab5-test.command.
import { APP, assert, latestMailLink, run } from './helpers.mjs';

const OUT = process.argv[2] ?? './out';
const ADMIN = { email: process.env.ADMIN_EMAIL ?? 'admin@cars.local', password: process.env.ADMIN_PASSWORD ?? '' };
const USER = { email: `anna${Date.now()}@test.local`, name: 'Anna Kowalska', password: 'Anna123!', newPassword: 'NoweHaslo456!' };

const apiCalls = [];
let authHeaderSeen = false;

async function login(page, email, password) {
  await page.goto(`${APP}/login`);
  await page.fill('#email', email);
  await page.fill('#password', password);
  await page.getByRole('button', { name: 'Zaloguj' }).click();
  await page.waitForURL('**/cars');
  await page.locator('tbody tr').first().waitFor();
}

async function logout(page) {
  await page.getByRole('button', { name: 'Wyloguj' }).click();
  await page.waitForURL('**/login');
}

const badge = (page) => page.getByTestId('nav-favorites').locator('.nav__badge');
const row = (page, text) => page.locator('tbody tr', { hasText: text });

await run('Lab 5 – konta użytkowników, JWT i role (React + Cars.API)', OUT, [
  ['Trasa /cars bez logowania → przekierowanie na /login', async ({ page, shot }) => {
    page.on('request', (r) => {
      if (r.url().includes('/api/')) {
        apiCalls.push(`${r.method()} ${r.url().replace(/^https?:\/\/[^/]+/, '')}`);
        if (r.url().includes('/api/cars') && r.headers()['authorization']?.startsWith('Bearer ')) authHeaderSeen = true;
      }
    });
    await page.goto(`${APP}/cars`);
    await page.waitForURL('**/login');
    await shot('01_login_redirect');
  }],

  ['Rejestracja nowego użytkownika', async ({ page, shot }) => {
    await page.getByRole('link', { name: 'Zarejestruj' }).first().click();
    await page.getByRole('heading', { name: 'Rejestracja' }).waitFor();
    await page.fill('#email', USER.email);
    await page.fill('#displayName', USER.name);
    await page.fill('#password', USER.password);
    await page.fill('#confirmPassword', USER.password);
    await shot('02_register_form');
    await page.getByRole('button', { name: 'Zarejestruj' }).click();
    await page.getByTestId('register-success').waitFor();
    await shot('03_register_success');
  }],

  ['Logowanie przed potwierdzeniem e-mail → 403', async ({ page, shot }) => {
    await page.goto(`${APP}/login`);
    await page.fill('#email', USER.email);
    await page.fill('#password', USER.password);
    await page.getByRole('button', { name: 'Zaloguj' }).click();
    await page.getByText('Adres e-mail nie został potwierdzony').waitFor();
    await shot('04_not_confirmed');
  }],

  ['Potwierdzenie adresu e-mail (link z wiadomości)', async ({ page, shot }) => {
    await page.goto(`${APP}/dev/mailbox`);
    await page.getByText('Cars – potwierdź adres e-mail').first().waitFor();
    await shot('05_dev_mailbox');
    const link = await latestMailLink(USER.email);
    await page.goto(link);
    await page.getByTestId('confirm-result').waitFor();
    const text = await page.getByTestId('confirm-result').innerText();
    assert(text.includes('potwierdzony'), `Nieoczekiwany wynik: ${text}`);
    await shot('06_email_confirmed');
  }],

  ['Logowanie → JWT w magazynie Zustand, nagłówek Authorization w żądaniach', async ({ page, shot }) => {
    await login(page, USER.email, USER.password);
    const auth = JSON.parse(await page.evaluate(() => localStorage.getItem('cars-auth')));
    assert(auth.state.token?.split('.').length === 3, 'Brak JWT w cars-auth');
    assert(auth.state.user.roles.join() === 'User', 'Rola inna niż User');
    assert(authHeaderSeen, 'Żądanie /api/cars bez nagłówka Authorization: Bearer');
    await page.getByTestId('nav-user').waitFor();
    assert((await page.getByTestId('nav-user').innerText()).includes(USER.name), 'Brak nazwy użytkownika w menu');
  }],

  ['Rola User: brak przycisków „Usuń”, ulubione użytkownika', async ({ page, shot }) => {
    assert((await page.getByRole('button', { name: 'Usuń', exact: true }).count()) === 0, 'User widzi przycisk Usuń');
    await row(page, 'Corolla').getByRole('button', { name: 'Dodaj do ulubionych' }).click();
    await row(page, 'Octavia').getByRole('button', { name: 'Dodaj do ulubionych' }).click();
    assert((await badge(page).innerText()) === '2', 'Licznik ulubionych ≠ 2');
    await shot('07_user_list');
  }],

  ['Wylogowanie', async ({ page, shot }) => {
    await logout(page);
    assert((await page.getByTestId('nav-favorites').count()) === 0, 'Po wylogowaniu widać licznik ulubionych');
    const auth = JSON.parse(await page.evaluate(() => localStorage.getItem('cars-auth')));
    assert(auth.state.token === null, 'Token nie został usunięty');
  }],

  ['Admin: przyciski „Usuń”, własne (puste) ulubione, usuwanie działa', async ({ page, shot }) => {
    await login(page, ADMIN.email, ADMIN.password);
    assert((await badge(page).innerText()) === '0', 'Admin widzi ulubione innego użytkownika');
    assert((await page.getByRole('button', { name: 'Usuń', exact: true }).count()) > 0, 'Admin nie widzi przycisku Usuń');
    await row(page, 'Golf').getByRole('button', { name: 'Dodaj do ulubionych' }).click();
    assert((await badge(page).innerText()) === '1', 'Licznik admina ≠ 1');
    await shot('08_admin_list');
    const before = await page.locator('tbody tr').count();
    page.once('dialog', (d) => d.accept());
    await row(page, 'Duster').getByRole('button', { name: 'Usuń', exact: true }).click();
    await page.waitForFunction((n) => document.querySelectorAll('tbody tr').length === n - 1, before);
    await logout(page);
  }],

  ['Ponowne logowanie Usera → jego ulubione (2) wracają', async ({ page, shot }) => {
    await login(page, USER.email, USER.password);
    assert((await badge(page).innerText()) === '2', 'Licznik Usera ≠ 2 po zmianie konta');
    assert((await row(page, 'Corolla').getByRole('button', { name: 'Usuń z ulubionych' }).count()) === 1, 'Brak ★ przy Corolli');
    assert((await row(page, 'Golf').getByRole('button', { name: 'Dodaj do ulubionych' }).count()) === 1, 'Golf (ulubiony admina) oznaczony u Usera');
    await shot('09_user_favorites_back');
  }],

  ['Niepoprawny token → 401 → wylogowanie i komunikat', async ({ page, shot }) => {
    await page.evaluate(() => {
      const a = JSON.parse(localStorage.getItem('cars-auth'));
      a.state.token = a.state.token.slice(0, -4) + 'abcd';
      localStorage.setItem('cars-auth', JSON.stringify(a));
    });
    const resp = page.waitForResponse((r) => r.url().endsWith('/api/cars') && r.request().method() === 'GET');
    await page.reload();
    assert((await resp).status() === 401, 'Backend nie zwrócił 401');
    await page.waitForURL('**/login');
    await page.getByText('Sesja wygasła').waitFor();
    await shot('10_invalid_token');
  }],

  ['Wygasły token (expiresAt w przeszłości) → automatyczne wylogowanie', async ({ page, shot }) => {
    await login(page, USER.email, USER.password);
    await page.evaluate(() => {
      const a = JSON.parse(localStorage.getItem('cars-auth'));
      a.state.expiresAt = new Date(Date.now() - 60_000).toISOString();
      localStorage.setItem('cars-auth', JSON.stringify(a));
    });
    await page.reload();
    await page.waitForURL('**/login');
    await page.getByText('Sesja wygasła').waitFor();
  }],

  ['Reset hasła: formularz → link z e-maila → nowe hasło → logowanie', async ({ page, shot }) => {
    await page.getByRole('link', { name: 'Nie pamiętasz hasła?' }).click();
    await page.getByRole('heading', { name: 'Nie pamiętasz hasła?' }).waitFor();
    await page.fill('#email', USER.email);
    await page.getByRole('button', { name: 'Wyślij link' }).click();
    await page.getByTestId('forgot-success').waitFor();
    await page.goto(await latestMailLink(USER.email));
    await page.fill('#newPassword', USER.newPassword);
    await page.fill('#confirm', USER.newPassword);
    await shot('11_reset_password');
    await page.getByRole('button', { name: 'Zmień hasło' }).click();
    await page.getByTestId('reset-success').waitFor();
    await login(page, USER.email, USER.newPassword);
    await shot('12_login_new_password');
  }],
]);

console.log('\nŻądania do API:\n  ' + [...new Set(apiCalls)].join('\n  '));
