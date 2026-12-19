import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { expect, oeffne, pruefeKeinHorizontalesScrollen, spieleRunde, test } from './hilfen';

/** Werte aus der Datei, damit Inhaltsänderungen keine Tests brechen. */
const C2 = JSON.parse(
  readFileSync(join(__dirname, '..', 'public', 'lektionen', 'chemie-pruefung-2.json'), 'utf-8'),
) as {
  id: string;
  titel: string;
  lernziele: { id: string; thema: string; text: string; bilder?: unknown[] }[];
  fragen: unknown[];
};
const THEMEN = [...new Set(C2.lernziele.map((lz) => lz.thema))];
const ANZAHL_BILDER = C2.lernziele.reduce((s, lz) => s + (lz.bilder?.length ?? 0), 0);
const titelMuster = new RegExp(C2.titel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

test.describe('Lektion Chemie: Test 2', () => {
  test('erscheint im Fach Chemie und öffnet alle Lernziele', async ({ page }) => {
    await oeffne(page, '/');
    await expect(page.getByText('Chemie', { exact: true }).first()).toBeVisible();
    const karte = page
      .getByRole('link', { name: titelMuster })
      .filter({ has: page.getByRole('progressbar') });
    await expect(karte.getByText(`${C2.lernziele.length} Lernziele`)).toBeVisible();
    await expect(karte.getByText(`${C2.fragen.length} Fragen`)).toBeVisible();
    await karte.click();
    await expect(page.getByRole('heading', { level: 1, name: C2.titel })).toBeVisible();
    await expect(page.getByRole('link', { name: /^Üben: / })).toHaveCount(C2.lernziele.length);
    await pruefeKeinHorizontalesScrollen(page, 'Lektionsübersicht Chemie Test 2');
  });

  test('Lernzettel: alle Themen, alle Abbildungen laden', async ({ page, beobachtung }) => {
    await oeffne(page, `/lektion/${C2.id}/lernzettel`);
    await expect(page.getByRole('heading', { level: 2 })).toHaveText(THEMEN);
    await expect(page.getByRole('heading', { level: 3 })).toHaveCount(C2.lernziele.length);
    const bilder = page.getByRole('figure').getByRole('img');
    await expect(bilder).toHaveCount(ANZAHL_BILDER);
    for (let i = 0; i < ANZAHL_BILDER; i++) {
      const bild = bilder.nth(i);
      await bild.scrollIntoViewIfNeeded();
      await expect
        .poll(() => bild.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0), {
          message: `Bild ${i + 1} geladen`,
        })
        .toBe(true);
    }
    expect(beobachtung.antworten.filter((a) => a.status >= 400)).toEqual([]);
    await pruefeKeinHorizontalesScrollen(page, 'Lernzettel Chemie Test 2');
  });

  test('Kurzfassung hat einen Abschnitt pro Thema', async ({ page }) => {
    await oeffne(page, `/lektion/${C2.id}/kurzfassung`);
    await expect(page.getByRole('heading', { level: 2 })).toHaveText([
      'Zur Prüfung',
      ...THEMEN,
      'Prüfungs-Check',
    ]);
    await pruefeKeinHorizontalesScrollen(page, 'Kurzfassung Chemie Test 2');
  });

  test('eine Lernrunde zu Sulfiden ist spielbar', async ({ page }) => {
    await oeffne(page, `/lektion/${C2.id}/lernen?modus=lernziel&lz=lz-sulfide`);
    await spieleRunde(page);
    await expect(page.getByRole('heading', { name: 'Runde geschafft!' })).toBeVisible();
  });
});
