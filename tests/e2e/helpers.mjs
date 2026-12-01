import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

export const APP = process.env.APP_URL ?? 'http://localhost:5173';
export const API = process.env.API_URL ?? 'http://localhost:5050/api';

/** Prosty runner kroków: wynik PASS/FAIL każdego kroku + zrzuty ekranu do katalogu OUT. */
export async function run(title, outDir, steps) {
  fs.mkdirSync(outDir, { recursive: true });
  // domyślnie Google Chrome zainstalowany w systemie; CHROMIUM_PATH – własna przeglądarka (np. w CI)
  const browser = await chromium.launch(
    process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH, headless: true } : { channel: 'chrome', headless: true },
  );
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1.5, locale: 'pl-PL' });
  const page = await context.newPage();
  const consoleErrors = [];
  page.on('pageerror', (e) => consoleErrors.push(String(e)));

  const results = [];
  const shot = (name) => page.screenshot({ path: path.join(outDir, `${name}.png`), fullPage: true });
  const ctx = { page, context, shot, consoleErrors };

  console.log(`\n=== ${title}`);
  for (const [name, fn] of steps) {
    try {
      await fn(ctx);
      results.push({ name, ok: true });
      console.log(`PASS  ${name}`);
    } catch (err) {
      results.push({ name, ok: false, error: String(err?.message ?? err).split('\n')[0] });
      console.log(`FAIL  ${name}\n      ${String(err?.message ?? err).split('\n').slice(0, 3).join('\n      ')}`);
      await shot(`FAIL-${results.length}`).catch(() => {});
      break; // kolejne kroki zależą od poprzednich
    }
  }
  await browser.close();
  const passed = results.filter((r) => r.ok).length;
  console.log(`\n${passed}/${steps.length} kroków PASS`);
  fs.writeFileSync(path.join(outDir, 'e2e-results.json'), JSON.stringify({ title, results, consoleErrors }, null, 2));
  process.exitCode = passed === steps.length ? 0 : 1;
}

export function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

export async function latestMailLink(to) {
  const res = await fetch(`${API}/dev/emails?to=${encodeURIComponent(to)}`);
  const mails = await res.json();
  assert(mails.length > 0, `Brak e-maila do ${to}`);
  return mails[0].links[0];
}
