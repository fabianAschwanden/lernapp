import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { expect, oeffne, pruefeKeinHorizontalesScrollen, spieleRunde, test } from './hilfen';

/** Werte aus der Datei, damit Inhaltsänderungen keine Tests brechen. */
const G1 = JSON.parse(
  readFileSync(join(__dirname, '..', 'public', 'lektionen', 'geografie-pruefung-1.json'), 'utf-8'),
) as {
  id: string;
  titel: string;
  lernziele: { id: string; thema: string; text: string; bilder?: unknown[] }[];
  fragen: unknown[];
};
const THEMEN = [...new Set(G1.lernziele.map((lz) => lz.thema))];
const ANZAHL_BILDER = G1.lernziele.reduce((s, lz) => s + (lz.bilder?.length ?? 0), 0);
const titelMuster = new RegExp(G1.titel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

test.describe('Lektion Geografie: Prüfung 1', () => {
  test('erscheint im Fach Geografie und öffnet alle Lernziele', async ({ page }) => {
    await oeffne(page, '/');
    await expect(page.getByText('Geografie', { exact: true }).first()).toBeVisible();
    const karte = page
      .getByRole('link', { name: titelMuster })
      .filter({ has: page.getByRole('progressbar') });
    await expect(karte.getByText(`${G1.lernziele.length} Lernziele`)).toBeVisible();
    await expect(karte.getByText(`${G1.fragen.length} Fragen`)).toBeVisible();
    await karte.click();
    await expect(page.getByRole('heading', { level: 1, name: G1.titel })).toBeVisible();
    await expect(page.getByRole('link', { name: /^Üben: / })).toHaveCount(G1.lernziele.length);
    await pruefeKeinHorizontalesScrollen(page, 'Lektionsübersicht Geografie Prüfung 1');
  });

  test('Lernzettel: alle Themen, alle Abbildungen laden', async ({ page, beobachtung }) => {
    await oeffne(page, `/lektion/${G1.id}/lernzettel`);
    await expect(page.getByRole('heading', { level: 2 })).toHaveText(THEMEN);
    await expect(page.getByRole('heading', { level: 3 })).toHaveCount(G1.lernziele.length);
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
    await pruefeKeinHorizontalesScrollen(page, 'Lernzettel Geografie Prüfung 1');
  });

  test('Kurzfassung hat einen Abschnitt pro Thema', async ({ page }) => {
    await oeffne(page, `/lektion/${G1.id}/kurzfassung`);
    await expect(page.getByRole('heading', { level: 2 })).toHaveText([
      'Zur Prüfung',
      ...THEMEN,
      'Prüfungs-Check',
    ]);
    await pruefeKeinHorizontalesScrollen(page, 'Kurzfassung Geografie Prüfung 1');
  });

  test('eine Lernrunde zum Zuordnen von Klimadiagrammen ist spielbar', async ({ page }) => {
    await oeffne(page, `/lektion/${G1.id}/lernen?modus=lernziel&lz=lz-diagramm-zuordnen`);
    await spieleRunde(page);
    await expect(page.getByRole('heading', { name: 'Runde geschafft!' })).toBeVisible();
  });
});
