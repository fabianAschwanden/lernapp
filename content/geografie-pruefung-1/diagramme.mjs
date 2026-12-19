// Erzeugt die Klimadiagramme (SVG) für die Lektion geografie-pruefung-1.
//
//   node content/geografie-pruefung-1/diagramme.mjs
//
// Ausgabe: public/bilder/geografie/*.svg (Dateinamen siehe QUELLEN.md «Abbildungen»).
// Werte aus den Fotos geschätzt (Transkript IMG_0110, 0111, 0113, 0117); Jahreswerte von 0110/0111
// wie auf dem Blatt beschriftet, bei der Übung (0117) aus den Monatswerten berechnet.
// Kein Ortsname und kein Klimatyp im Bild (Titel nur «Klimadiagramm»).
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ziel = resolve(dirname(fileURLToPath(import.meta.url)), '../../public/bilder/geografie');
mkdirSync(ziel, { recursive: true });

const MONATE = 'JFMAMJJASOND'.split('');
const SCHRIFT = "system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif";
const ROT = '#d62828';
const BLAU = '#2f6db5';
const f1 = (x) => Math.round(x * 10) / 10;
const komma = (x) => String(f1(x)).replace('.', ',').replace('-', '−');

function svgKopf(titel) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 260" font-family="${SCHRIFT}" role="img" aria-labelledby="t"><title id="t">${titel}</title><rect width="320" height="260" fill="#fff"/>`;
}

/** Glatte Kurve (Catmull-Rom → kubische Bézier) durch die Punkte. */
function glatt(p) {
  let d = `M${f1(p[0][0])},${f1(p[0][1])}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
    const c1 = [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6];
    const c2 = [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6];
    d += `C${f1(c1[0])},${f1(c1[1])} ${f1(c2[0])},${f1(c2[1])} ${f1(c[0])},${f1(c[1])}`;
  }
  return d;
}

// ---------- Traditionelles Klimadiagramm (Temperaturlinie, Niederschlagssäulen) ----------
// Raster wie im Material: 8 Zeilen à 10 °C (−40 … 40 °C), Niederschlag 0 mm auf Höhe −40 °C.
// Skala «gemaessigt»: 10 °C = 50 mm (0 °C = 200 mm); Skala «tropisch»: 10 °C = 100 mm (0 °C = 400 mm).
const SKALEN = {
  gemaessigt: { mmProZeile: 50, nMax: 250 },
  tropisch: { mmProZeile: 100, nMax: 700 },
};

function traditionell({ t, n, skala, tMin = -20, nMax, jahresT, jahresN }) {
  const s = SKALEN[skala];
  const x0 = 46, x1 = 274, y0 = 26, zeile = 22, zeilen = 8;
  const y1 = y0 + zeile * zeilen;
  const sp = (x1 - x0) / 12;
  const yT = (grad) => y1 - ((grad + 40) / 10) * zeile;
  const yN = (mm) => Math.max(y0, y1 - (mm / s.mmProZeile) * zeile);
  const tm = jahresT ?? t.reduce((a, b) => a + b, 0) / 12;
  const ns = jahresN ?? Math.round(n.reduce((a, b) => a + b, 0));
  let o = svgKopf('Klimadiagramm');
  // Säulen
  n.forEach((mm, i) => {
    if (mm <= 0) return;
    const y = yN(mm);
    o += `<rect x="${f1(x0 + i * sp + 1)}" y="${f1(y)}" width="${f1(sp - 2)}" height="${f1(y1 - y)}" fill="${BLAU}" fill-opacity=".8"/>`;
  });
  // Raster
  for (let i = 1; i < 12; i++) o += `<line x1="${f1(x0 + i * sp)}" y1="${y0}" x2="${f1(x0 + i * sp)}" y2="${y1}" stroke="#9aa3ad" stroke-width=".6"/>`;
  for (let r = 1; r < zeilen; r++) o += `<line x1="${x0}" y1="${y0 + r * zeile}" x2="${x1}" y2="${y0 + r * zeile}" stroke="#9aa3ad" stroke-width=".6"/>`;
  o += `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="none" stroke="#333" stroke-width="1.2"/>`;
  // Temperaturkurve: Monatsmitte, an den Rändern Mittel aus Dezember und Januar
  const rand = (t[0] + t[11]) / 2;
  const pkt = [[x0, yT(rand)], ...t.map((g, i) => [x0 + (i + 0.5) * sp, yT(g)]), [x1, yT(rand)]];
  o += `<path d="${glatt(pkt)}" fill="none" stroke="#fff" stroke-width="5.5" stroke-linejoin="round"/>`;
  o += `<path d="${glatt(pkt)}" fill="none" stroke="${ROT}" stroke-width="2.6" stroke-linejoin="round"/>`;
  // Achsen
  o += `<g font-size="11" fill="#222"><text x="8" y="12" font-weight="bold" fill="${ROT}">T</text><text x="8" y="23" fill="${ROT}">°C</text>`;
  o += `<text x="312" y="12" text-anchor="end" font-weight="bold" fill="${BLAU}">N</text><text x="312" y="23" text-anchor="end" fill="${BLAU}">mm</text>`;
  for (let g = tMin; g <= 30; g += 10) o += `<text x="${x0 - 4}" y="${f1(yT(g) + 4)}" text-anchor="end">${String(g).replace('-', '−')}</text>`;
  for (let mm = 0; mm <= (nMax ?? s.nMax); mm += s.mmProZeile) o += `<text x="${x1 + 4}" y="${f1(yN(mm) + 4)}">${mm}</text>`;
  MONATE.forEach((m, i) => (o += `<text x="${f1(x0 + (i + 0.5) * sp)}" y="${y1 + 14}" text-anchor="middle">${m}</text>`));
  o += `<text x="${x0}" y="${y1 + 32}">Mittlere Jahrestemperatur ${komma(tm)} °C</text>`;
  o += `<text x="${x0}" y="${y1 + 48}">Jahresniederschlag ${ns} mm</text></g></svg>\n`;
  return o;
}

// ---------- Walter-Klimadiagramm ----------
// Massstab 10 °C = 20 mm; über 100 mm gestaucht (10 °C = 200 mm), Fläche darüber dunkel.
// Humid (N über T): senkrecht schraffiert; arid (N unter T): gepunktet.
const nAeq = (mm) => (mm <= 100 ? mm / 2 : 50 + (mm - 100) / 20);

function walter({ t, n, titel = 'Klimadiagramm', zusatz = '' }) {
  const x0 = 46, x1 = 274, yo = 26, yu = 234;
  const unten = Math.min(0, Math.floor(Math.min(...t) / 10) * 10);
  const oben = Math.max(40, Math.ceil(Math.max(...t, ...n.map(nAeq)) / 5) * 5);
  const k = (yu - yo) / (oben - unten);
  const y = (g) => yu - (g - unten) * k;
  const sp = (x1 - x0) / 12;
  const xs = MONATE.map((_, i) => x0 + (i + 0.5) * sp);
  const tP = t.map((g, i) => [xs[i], y(g)]);
  const nP = n.map((mm, i) => [xs[i], y(nAeq(mm))]);
  const pts = (p) => p.map(([a, b]) => `${f1(a)},${f1(b)}`).join(' ');
  const unter = (p) => `${pts(p)} ${f1(p[11][0])},${yu} ${f1(p[0][0])},${yu}`;
  const ueber = (p) => `${pts(p)} ${f1(p[11][0])},${yo} ${f1(p[0][0])},${yo}`;
  let o = svgKopf(titel);
  o += `<defs><pattern id="h" width="3.5" height="4" patternUnits="userSpaceOnUse"><line x1="1" y1="0" x2="1" y2="4" stroke="${BLAU}" stroke-width="1.1"/></pattern>`;
  o += `<pattern id="p" width="4.5" height="4.5" patternUnits="userSpaceOnUse"><circle cx="2.2" cy="2.2" r="1" fill="${ROT}"/></pattern>`;
  o += `<clipPath id="uN"><polygon points="${unter(nP)}"/></clipPath><clipPath id="uT"><polygon points="${unter(tP)}"/></clipPath>`;
  o += `<clipPath id="g"><rect x="0" y="0" width="320" height="${f1(y(50))}"/></clipPath></defs>`;
  // Raster
  for (let g = unten; g <= oben; g += 10) o += `<line x1="${x0}" y1="${f1(y(g))}" x2="${x1}" y2="${f1(y(g))}" stroke="${g === 0 ? '#555' : '#d3d8de'}" stroke-width="${g === 0 ? 1 : 0.6}"/>`;
  // Flächen
  o += `<polygon points="${ueber(tP)}" fill="url(#h)" clip-path="url(#uN)"/>`;
  o += `<polygon points="${ueber(nP)}" fill="url(#p)" clip-path="url(#uT)"/>`;
  if (Math.max(...n) > 100) o += `<polygon points="${unter(nP)}" fill="#1d3557" clip-path="url(#g)"/>`;
  // Kurven
  o += `<polyline points="${pts(nP)}" fill="none" stroke="${BLAU}" stroke-width="2.2" stroke-linejoin="round"/>`;
  o += `<polyline points="${pts(tP)}" fill="none" stroke="${ROT}" stroke-width="2.2" stroke-linejoin="round"/>`;
  // Achsen
  o += `<line x1="${x0}" y1="${yo}" x2="${x0}" y2="${yu}" stroke="${ROT}" stroke-width="1.4"/><line x1="${x1}" y1="${f1(y(0))}" x2="${x1}" y2="${yo}" stroke="${BLAU}" stroke-width="1.4"/>`;
  o += `<g font-size="11" fill="#222"><text x="8" y="14" fill="${ROT}">°C</text><text x="312" y="14" text-anchor="end" fill="${BLAU}">mm</text>`;
  for (let g = unten; g <= Math.min(oben, 40); g += 10) o += `<text x="${x0 - 4}" y="${f1(y(g) + 4)}" text-anchor="end" fill="${ROT}">${String(g).replace('-', '−')}</text>`;
  for (let g = 10; g <= Math.min(oben, 50); g += 10) o += `<text x="${x1 + 4}" y="${f1(y(g) + 4)}" fill="${BLAU}">${g * 2}</text>`;
  for (let mm = 200; nAeq(mm) <= oben; mm += 100) o += `<text x="${x1 + 4}" y="${f1(y(nAeq(mm)) + 4)}" fill="${BLAU}">${mm}</text>`;
  o += `<text x="${x1 + 4}" y="${f1(y(0) + 4)}" fill="${BLAU}">0</text>`;
  MONATE.forEach((m, i) => (o += `<text x="${f1(xs[i])}" y="${yu + 16}" text-anchor="middle">${m}</text>`));
  o += zusatz + '</g></svg>\n';
  return o;
}

// ---------- Daten ----------
const diagramme = {
  // IMG_0110: acht Klimatypen (Jahreswerte wie beschriftet)
  'klima-niamey': { skala: 'tropisch', tMin: 0, t: [25, 27, 31, 33, 33, 31, 28, 27, 28, 30, 29, 26], n: [0, 0, 0, 5, 35, 75, 190, 210, 95, 15, 0, 0], jahresT: 28.9, jahresN: 636 },
  'klima-moskau': { skala: 'gemaessigt', t: [-10, -9, -4, 5, 12, 17, 19, 17, 11, 4, -3, -8], n: [30, 25, 30, 35, 50, 70, 75, 70, 55, 45, 45, 40], jahresT: 3.6, jahresN: 613 },
  'klima-assuan': { skala: 'tropisch', tMin: 0, t: [16, 18, 22, 27, 31, 33, 33, 33, 30, 27, 22, 17], n: [0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0], jahresT: 26.5, jahresN: 2 },
  'klima-valentia': { skala: 'gemaessigt', t: [7, 7, 8, 9, 11, 13, 15, 15, 14, 12, 9, 8], n: [165, 130, 115, 90, 75, 80, 95, 120, 125, 155, 145, 170], jahresT: 10.3, jahresN: 1443 },
  'klima-kisangani': { skala: 'tropisch', tMin: 0, t: [25.5, 26, 26, 25.5, 25, 24.5, 24, 24, 24.5, 25, 25, 25], n: [55, 85, 180, 165, 140, 95, 85, 165, 175, 215, 180, 100], jahresT: 24.6, jahresN: 1804 },
  'klima-bern': { skala: 'gemaessigt', t: [-1, 0, 4, 8, 12, 16, 18, 17, 14, 9, 3, 0], n: [55, 55, 65, 80, 110, 120, 115, 115, 100, 80, 75, 65], jahresT: 8.3, jahresN: 1000 },
  'klima-karasjok': { skala: 'gemaessigt', t: [-16, -15, -10, -2, 5, 11, 15, 12, 6, -2, -9, -13], n: [15, 15, 10, 15, 25, 45, 60, 55, 50, 30, 25, 15], jahresT: -2.6, jahresN: 364 },
  'klima-catania': { skala: 'gemaessigt', tMin: 0, nMax: 150, t: [11, 11, 13, 15, 19, 24, 27, 27, 25, 20, 16, 12], n: [75, 50, 45, 40, 20, 5, 2, 15, 40, 75, 110, 100], jahresT: 17.3, jahresN: 624 },
  // IMG_0111: knifflige Diagramme
  'klima-johannesburg': { skala: 'tropisch', tMin: 0, t: [19, 19, 18, 16, 13, 10, 10, 13, 16, 18, 19, 19], n: [125, 110, 90, 55, 20, 5, 5, 5, 25, 65, 120, 140], jahresT: 15.5, jahresN: 752 },
  'klima-quito': { skala: 'gemaessigt', tMin: 0, nMax: 300, t: [13, 13, 13, 13, 13, 12.5, 12.5, 13, 13, 13, 13, 13], n: [105, 110, 135, 200, 130, 50, 25, 45, 80, 100, 100, 100], jahresT: 12.6, jahresN: 1120 },
  'klima-jungfraujoch': { skala: 'gemaessigt', t: [-14, -15, -13, -9, -5, -2, 1, 0, -3, -7, -11, -13], n: [135, 115, 135, 160, 185, 200, 205, 200, 155, 160, 130, 140], jahresT: -8.4, jahresN: 1870 },
  // IMG_0117: Übung, Werte typgerecht zur Kurzbeschreibung festgelegt
  'uebung-a': { skala: 'gemaessigt', tMin: 0, nMax: 150, t: [10, 11, 13, 15, 18, 22, 25, 25, 22, 18, 14, 11], n: [110, 95, 75, 50, 25, 8, 3, 10, 40, 80, 115, 130] },
  'uebung-b': { skala: 'tropisch', tMin: 0, t: [25, 27, 30, 32, 31, 29, 27, 26, 27, 28, 27, 25], n: [0, 0, 2, 10, 45, 110, 250, 300, 160, 30, 2, 0] },
  'uebung-c': { skala: 'gemaessigt', t: [-2, 0, 4, 8, 12, 16, 18, 17, 14, 9, 4, 0], n: [35, 35, 40, 45, 60, 70, 70, 65, 50, 40, 40, 35] },
  'uebung-d': { skala: 'tropisch', tMin: 0, t: [27, 27, 27, 26, 25.5, 25, 25, 25, 26, 27, 27, 27], n: [280, 250, 300, 180, 30, 5, 0, 0, 10, 60, 150, 260] },
  'uebung-e': { skala: 'gemaessigt', t: [6, 6, 7, 9, 11, 13, 15, 15, 13, 11, 8, 7], n: [100, 85, 75, 60, 55, 55, 60, 70, 80, 95, 95, 100] },
  'uebung-f': { skala: 'gemaessigt', t: [-20, -18, -10, 2, 12, 19, 23, 20, 12, 2, -10, -18], n: [12, 10, 10, 15, 25, 35, 40, 38, 25, 20, 15, 14] },
  'uebung-g': { skala: 'gemaessigt', tMin: 0, nMax: 150, t: [22, 22, 21, 19, 16, 14, 13, 14, 15, 17, 19, 21], n: [5, 8, 15, 40, 90, 110, 100, 80, 45, 25, 12, 8] },
  'uebung-h': { skala: 'tropisch', tMin: 0, t: [26, 26, 27, 27, 26, 26, 25, 25, 26, 26, 26, 26], n: [250, 220, 280, 300, 240, 180, 160, 170, 210, 260, 280, 270] },
  'uebung-i': { skala: 'tropisch', tMin: 0, t: [28, 28, 28, 27, 25, 23, 23, 25, 28, 30, 30, 29], n: [90, 100, 70, 15, 0, 0, 0, 0, 0, 5, 30, 70] },
  'uebung-j': { skala: 'gemaessigt', tMin: -30, t: [-25, -24, -18, -8, 2, 9, 12, 9, 3, -7, -17, -22], n: [8, 7, 6, 8, 15, 30, 40, 38, 25, 15, 10, 8] },
  'uebung-k': { skala: 'tropisch', tMin: 0, t: [25, 27, 30, 33, 35, 35, 35, 34, 33, 31, 28, 26], n: [0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0] },
  'uebung-l': { skala: 'gemaessigt', t: [5, 5, 7, 8, 11, 13, 15, 15, 13, 10, 7, 6], n: [70, 60, 60, 55, 55, 55, 60, 65, 65, 75, 75, 75] },
};

// IMG_0113: Walter-Diagramme, Werte typgerecht zur Kurzbeschreibung festgelegt
// (arid: Rom Jun–Aug, Tripolis Apr–Sep, Enugu Nov–Feb; humid: Sinder Jul–Aug, Ouagadougou Jun–Sep)
const walterDaten = {
  'walter-kiruna': { t: [-14, -13, -9, -3, 4, 10, 13, 11, 5, -2, -8, -12], n: [30, 25, 25, 25, 30, 50, 80, 70, 45, 40, 35, 30] },
  'walter-zuerich': { t: [-1, 0, 4, 8, 12, 16, 18, 17, 14, 9, 4, 0], n: [70, 70, 75, 90, 110, 135, 140, 130, 100, 80, 80, 75] },
  'walter-rom': { t: [8, 9, 11, 14, 18, 22, 25, 25, 22, 17, 12, 9], n: [80, 70, 60, 55, 45, 20, 12, 25, 70, 110, 120, 95] },
  'walter-tripolis': { t: [12, 13, 16, 19, 22, 25, 27, 28, 26, 23, 18, 14], n: [80, 45, 40, 10, 5, 1, 0, 0, 10, 55, 60, 95] },
  'walter-in-salah': { t: [13, 16, 20, 25, 30, 35, 37, 36, 33, 27, 19, 14], n: [2, 1, 0, 0, 0, 0, 0, 1, 0, 1, 2, 2] },
  'walter-sinder': { t: [23, 26, 30, 33, 34, 32, 29, 27, 29, 30, 27, 24], n: [0, 0, 0, 2, 15, 40, 120, 200, 40, 5, 0, 0] },
  'walter-ouagadougou': { t: [25, 28, 31, 33, 32, 29, 27, 26, 27, 29, 28, 25], n: [0, 2, 8, 20, 55, 120, 190, 260, 150, 35, 1, 0] },
  'walter-enugu': { t: [26, 28, 29, 28, 27, 26, 25, 25, 26, 26, 27, 26], n: [15, 20, 70, 150, 220, 240, 170, 180, 240, 200, 40, 10] },
  'walter-kisangani': { t: [25, 25, 25, 25, 25, 24, 24, 24, 24, 24, 24, 24], n: [100, 120, 170, 190, 160, 120, 130, 160, 180, 220, 190, 120] },
};

for (const [name, d] of Object.entries(diagramme)) writeFileSync(join(ziel, `${name}.svg`), traditionell(d));
for (const [name, d] of Object.entries(walterDaten)) writeFileSync(join(ziel, `${name}.svg`), walter(d));

// Prinzip (Plakat IMG_0112): Winterregen, trockener Sommer, mit Beschriftung
const lbl = (x, y, txt, farbe) => `<text x="${x}" y="${y}" text-anchor="middle" font-weight="bold" fill="${farbe}" stroke="#fff" stroke-width="3" paint-order="stroke">${txt}</text>`;
writeFileSync(
  join(ziel, 'walter-prinzip.svg'),
  walter({
    titel: 'Walter-Klimadiagramm: Prinzip',
    t: [10, 11, 13, 16, 20, 24, 27, 27, 24, 19, 14, 11],
    n: [75, 65, 55, 45, 30, 15, 8, 12, 35, 60, 80, 85],
    zusatz:
      lbl(98, 150, 'humid', BLAU) + lbl(256, 128, 'humid', BLAU) + lbl(168, 168, 'arid', ROT) +
      `<text x="160" y="32" text-anchor="middle" font-size="11">10 °C ≙ 20 mm</text>`,
  }),
);
console.log(`${Object.keys(diagramme).length + Object.keys(walterDaten).length + 1} Diagramme → ${ziel}`);
