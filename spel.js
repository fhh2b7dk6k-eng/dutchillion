// Dutchillion – fase 2: logica zonder database.
// Gewoon script (geen module), zodat je de functies in de console kunt proberen.

// ── Instellingen ──────────────────────────────────────────────────────────────
// Komen erbij in stap 2c en 2d (typfoutafstand, gewicht per niveau, denkbeeldige spelers).

// ── Normaliseren ──────────────────────────────────────────────────────────────
// Zet elke tekst in dezelfde vorm, zodat "De Maas", "maas " en "MAAS" gelijk worden.
// Dezelfde regels gelden voor wat de speler typt én voor de antwoorden en aliassen.
const LIDWOORDEN = /^(de|het|een) /;

function normaliseer(tekst) {
  return tekst
    .normalize("NFKD")              // "é" → "e" + los accent, "Ĳ" (één teken) → "IJ"
    .replace(/\p{M}/gu, "")         // losse accenttekens weg
    .toLowerCase()
    .replace(/\s+/g, " ")           // tabs, enters en dubbele spaties → één spatie
    .trim()
    .replace(LIDWOORDEN, "");       // "de maas" → "maas" (alleen aan het begin)
}

// ── Vraag laden ───────────────────────────────────────────────────────────────
// Maakt per antwoord een lijst "vormen": het antwoord zelf plus de aliassen, genormaliseerd.
// Zo hoef je in vraag.json nooit zelf te normaliseren.
let vraag = null;

async function laadVraag(pad = "vraag.json") {
  const antwoord = await fetch(pad);
  if (!antwoord.ok) throw new Error(`${pad} laden mislukt: ${antwoord.status}`);
  const data = await antwoord.json();

  data.antwoorden = data.antwoorden.map((a) => ({
    ...a,
    vormen: [a.antwoord, ...a.aliassen].map(normaliseer),
  }));
  return data;
}

// ── Start ─────────────────────────────────────────────────────────────────────
if (typeof document !== "undefined") {
  laadVraag()
    .then((data) => {
      vraag = data;
      document.querySelector("[data-vraag]").textContent = data.vraag;
      console.log(`Vraag geladen: ${data.antwoorden.length} antwoorden.`, data);
    })
    .catch((fout) => {
      document.querySelector("[data-vraag]").textContent = "De vraag kon niet laden.";
      console.error(fout);
    });
}

// Voor node-tests (in de browser bestaat module niet).
if (typeof module !== "undefined") module.exports = { normaliseer };
