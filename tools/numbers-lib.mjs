// Number words in English, Spanish and Basque, and the data of the "numbers" topics of 2nd year English (2/ingelesa/data-numbers.js).
// Basque counts in twenties: 40 = berrogei (2x20), 60 = hirurogei, 80 = laurogei; 21 = hogeita bat, 31 = hogeita hamaika, 58 = berrogeita hemezortzi.

const EN_U = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const EN_T = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
export function en(n) {
  if (n < 20) return EN_U[n];
  if (n < 100) return EN_T[Math.floor(n / 10)] + (n % 10 ? "-" + EN_U[n % 10] : "");
  if (n < 1000) return EN_U[Math.floor(n / 100)] + " hundred" + (n % 100 ? " and " + en(n % 100) : "");
  if (n < 1000000) return en(Math.floor(n / 1000)) + " thousand" + (n % 1000 ? " " + en(n % 1000) : "");
  throw new Error("out of range " + n);
}

const ES_U = ["cero", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once", "doce", "trece", "catorce", "quince", "dieciséis", "diecisiete", "dieciocho", "diecinueve", "veinte",
  "veintiuno", "veintidós", "veintitrés", "veinticuatro", "veinticinco", "veintiséis", "veintisiete", "veintiocho", "veintinueve"];
const ES_T = ["", "", "", "treinta", "cuarenta", "cincuenta", "sesenta", "setenta", "ochenta", "noventa"];
const ES_H = ["", "cien", "doscientos", "trescientos", "cuatrocientos", "quinientos", "seiscientos", "setecientos", "ochocientos", "novecientos"];
export function es(n) {
  if (n < 30) return ES_U[n];
  if (n < 100) return ES_T[Math.floor(n / 10)] + (n % 10 ? " y " + ES_U[n % 10] : "");
  if (n < 1000) return (n === 100 ? "cien" : n < 200 ? "ciento" : ES_H[Math.floor(n / 100)]) + (n % 100 ? " " + es(n % 100) : "");
  if (n < 1000000) return (n < 2000 ? "mil" : es(Math.floor(n / 1000)) + " mil") + (n % 1000 ? " " + es(n % 1000) : "");
  throw new Error("out of range " + n);
}

const EU_U = ["zero", "bat", "bi", "hiru", "lau", "bost", "sei", "zazpi", "zortzi", "bederatzi", "hamar", "hamaika", "hamabi", "hamahiru", "hamalau", "hamabost", "hamasei", "hamazazpi", "hemezortzi", "hemeretzi"];
const EU_BASE = ["", "hogei", "berrogei", "hirurogei", "laurogei"];
const EU_H = ["", "ehun", "berrehun", "hirurehun", "laurehun", "bostehun", "seiehun", "zazpiehun", "zortziehun", "bederatziehun"];
export function eu(n) {
  if (n < 20) return EU_U[n];
  if (n < 100) { const q = Math.floor(n / 20), r = n % 20; return r ? EU_BASE[q] + "ta " + EU_U[r] : EU_BASE[q]; }
  if (n < 1000) { const h = Math.floor(n / 100), r = n % 100; return r ? EU_H[h] + " eta " + eu(r) : EU_H[h]; }
  if (n < 1000000) { const k = Math.floor(n / 1000), r = n % 1000; return (k === 1 ? "mila" : eu(k) + " mila") + (r ? " eta " + eu(r) : ""); }
  throw new Error("out of range " + n);
}

/** Basque genitive of a number word (used in "X(r)en ondoren": after X): -ren after a vowel or r, -en after another consonant. */
export function euGen(w) { return /[aeiour]$/.test(w) ? w + "ren" : w + "en"; }

const pick = (a, k) => a[k % a.length];
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);

/** Clue sentences [en, eu, es] for number n (other numbers only, never n itself): 8 or more per level, three levels. */
export function clues(n) {
  const T = (e, u, s) => [e, u, s];
  const st = n >= 10000 ? 1000 : n >= 1000 ? 100 : n >= 100 ? 100 : n >= 20 && n % 10 === 0 ? 10 : 1;   // size of one step: 1, 10, 100, 1000
  const p1 = n - st, n1 = n + st, p2 = n - 2 * st, n2 = n + 2 * st, p3 = n - 3 * st;
  const L = [[], [], []];
  // level 1: neighbours
  L[0].push(T(`It comes after ${en(p1)}.`, `${euGen(eu(p1))} ondoren dator.`, `Viene después de ${es(p1)}.`));
  L[0].push(T(`It comes before ${en(n1)}.`, `${euGen(eu(n1))} aurretik dator.`, `Viene antes de ${es(n1)}.`));
  L[0].push(T(`It is between ${en(p1)} and ${en(n1)}.`, `${eu(p1)} eta ${eu(n1)} artean dago.`, `Está entre ${es(p1)} y ${es(n1)}.`));
  if (p2 > 0) L[0].push(T(`We say ${en(p2)}, ${en(p1)}, and then this number.`, `${eu(p2)}, ${eu(p1)} esaten dugu, eta gero zenbaki hau.`, `Decimos ${es(p2)}, ${es(p1)} y luego este número.`));
  L[0].push(T(`We say this number, and then ${en(n1)}.`, `Zenbaki hau esaten dugu, eta gero ${eu(n1)}.`, `Decimos este número y luego ${es(n1)}.`));
  if (p3 > 0) L[0].push(T(`Count: ${en(p3)}, ${en(p2)}, ${en(p1)}, and this one.`, `Kontatu: ${eu(p3)}, ${eu(p2)}, ${eu(p1)} eta hau.`, `Cuenta: ${es(p3)}, ${es(p2)}, ${es(p1)} y este.`));
  L[0].push(T(`Count after it: ${en(n1)}, ${en(n2)}.`, `Honen ondoren kontatu: ${eu(n1)}, ${eu(n2)}.`, `Cuenta después de él: ${es(n1)}, ${es(n2)}.`));
  L[0].push(T(`It is the number just before ${en(n1)}.`, `${euGen(eu(n1))} aurreko zenbakia da.`, `Es el número justo antes de ${es(n1)}.`));
  L[0].push(T(`It is ${en(st)} more than ${en(p1)}.`, `${eu(p1)} baino ${eu(st)} gehiago da.`, `Es ${es(st)} más que ${es(p1)}.`));
  L[0].push(T(`It is ${en(st)} less than ${en(n1)}.`, `${eu(n1)} baino ${eu(st)} gutxiago da.`, `Es ${es(st)} menos que ${es(n1)}.`));
  L[0].push(T(`It is the number just after ${en(p1)}.`, `${euGen(eu(p1))} ondoko zenbakia da.`, `Es el número justo después de ${es(p1)}.`));
  // level 2: sums and differences
  const a = Math.max(st, Math.floor(n / 3 / st) * st), b = n - a;
  if (b > 0 && a !== b) L[1].push(T(`It is ${en(a)} plus ${en(b)}.`, `${eu(a)} gehi ${eu(b)} da.`, `Es ${es(a)} más ${es(b)}.`));
  const c = Math.max(st, Math.floor(n / 2 / st) * st), d = n - c;
  if (d > 0) L[1].push(T(`${cap(en(c))} and ${en(d)} make this number.`, `${cap(eu(c))} eta ${eu(d)} batuta zenbaki hau ateratzen da.`, `${cap(es(c))} y ${es(d)} dan este número.`));
  L[1].push(T(`It is ${en(n + 5 * st)} minus ${en(5 * st)}.`, `${eu(n + 5 * st)} ken ${eu(5 * st)} da.`, `Es ${es(n + 5 * st)} menos ${es(5 * st)}.`));
  L[1].push(T(`It is ${en(n + 3 * st)} minus ${en(3 * st)}.`, `${eu(n + 3 * st)} ken ${eu(3 * st)} da.`, `Es ${es(n + 3 * st)} menos ${es(3 * st)}.`));
  L[1].push(T(`If you add ${en(st)} to it, you get ${en(n1)}.`, `${eu(st)} gehituz gero, ${eu(n1)} ateratzen da.`, `Si le sumas ${es(st)}, sale ${es(n1)}.`));
  L[1].push(T(`If you add ${en(2 * st)} to it, you get ${en(n2)}.`, `${eu(2 * st)} gehituz gero, ${eu(n2)} ateratzen da.`, `Si le sumas ${es(2 * st)}, sale ${es(n2)}.`));
  if (p2 > 0) L[1].push(T(`If you take ${en(2 * st)} away from it, you get ${en(p2)}.`, `${eu(2 * st)} kenduz gero, ${eu(p2)} ateratzen da.`, `Si le quitas ${es(2 * st)}, sale ${es(p2)}.`));
  if (p1 > 0) L[1].push(T(`If you take ${en(st)} away from it, you get ${en(p1)}.`, `${eu(st)} kenduz gero, ${eu(p1)} ateratzen da.`, `Si le quitas ${es(st)}, sale ${es(p1)}.`));
  L[1].push(T(`${cap(en(n + 4 * st))} minus ${en(4 * st)} is this number.`, `${cap(eu(n + 4 * st))} ken ${eu(4 * st)} zenbaki hau da.`, `${cap(es(n + 4 * st))} menos ${es(4 * st)} es este número.`));
  // level 3: doubles, halves, bigger jumps
  if (n % (2 * st) === 0 && n >= 4 * st) L[2].push(T(`It is double ${en(n / 2)}.`, `${euGen(eu(n / 2))} bikoitza da.`, `Es el doble de ${es(n / 2)}.`));
  if (n * 2 <= 20000) L[2].push(T(`It is half of ${en(n * 2)}.`, `${euGen(eu(n * 2))} erdia da.`, `Es la mitad de ${es(n * 2)}.`));
  L[2].push(T(`If you add ${en(10 * st)} to it, you get ${en(n + 10 * st)}.`, `${eu(10 * st)} gehituz gero, ${eu(n + 10 * st)} ateratzen da.`, `Si le sumas ${es(10 * st)}, sale ${es(n + 10 * st)}.`));
  if (n > 10 * st) L[2].push(T(`If you take ${en(10 * st)} away from it, you get ${en(n - 10 * st)}.`, `${eu(10 * st)} kenduz gero, ${eu(n - 10 * st)} ateratzen da.`, `Si le quitas ${es(10 * st)}, sale ${es(n - 10 * st)}.`));
  L[2].push(T(`It comes right after ${en(p1)} and right before ${en(n1)}.`, `${euGen(eu(p1))} ondoren dator eta ${euGen(eu(n1))} aurretik.`, `Viene justo después de ${es(p1)} y justo antes de ${es(n1)}.`));
  L[2].push(T(`Think of ${en(p1)}, add ${en(st)}, and you have it.`, `Pentsatu ${eu(p1)}, gehitu ${eu(st)}, eta hor duzu.`, `Piensa en ${es(p1)}, suma ${es(st)} y ya lo tienes.`));
  L[2].push(T(`Think of ${en(n1)}, take away ${en(st)}, and you have it.`, `Pentsatu ${eu(n1)}, kendu ${eu(st)}, eta hor duzu.`, `Piensa en ${es(n1)}, quita ${es(st)} y ya lo tienes.`));
  if (n - 2 * st > 0) L[2].push(T(`It is ${en(2 * st)} more than ${en(n - 2 * st)}.`, `${eu(n - 2 * st)} baino ${eu(2 * st)} gehiago da.`, `Es ${es(2 * st)} más que ${es(n - 2 * st)}.`));
  L[2].push(T(`It is ${en(3 * st)} less than ${en(n + 3 * st)}.`, `${eu(n + 3 * st)} baino ${eu(3 * st)} gutxiago da.`, `Es ${es(3 * st)} menos que ${es(n + 3 * st)}.`));
  L[2].push(T(`It is between ${en(p2)} and ${en(n2)}, in the middle.`, `${eu(p2)} eta ${eu(n2)} artean dago, erdian.`, `Está entre ${es(p2)} y ${es(n2)}, en el medio.`));
  // top up with the same kinds of clue using other jump sizes, so tens and hundreds also get plenty
  for (let k = 6; k <= 12; k++) {
    L[1].push(T(`It is ${en(n + k * st)} minus ${en(k * st)}.`, `${eu(n + k * st)} ken ${eu(k * st)} da.`, `Es ${es(n + k * st)} menos ${es(k * st)}.`));
    L[2].push(T(`If you add ${en(k * st)} to it, you get ${en(n + k * st)}.`, `${eu(k * st)} gehituz gero, ${eu(n + k * st)} ateratzen da.`, `Si le sumas ${es(k * st)}, sale ${es(n + k * st)}.`));
    if (n - k * st > 0) L[2].push(T(`If you take ${en(k * st)} away from it, you get ${en(n - k * st)}.`, `${eu(k * st)} kenduz gero, ${eu(n - k * st)} ateratzen da.`, `Si le quitas ${es(k * st)}, sale ${es(n - k * st)}.`));
  }
  for (let k = 2; k <= 6; k++) {
    if (n - k * st > 0) L[0].push(T(`It is ${en(k * st)} more than ${en(n - k * st)}.`, `${eu(n - k * st)} baino ${eu(k * st)} gehiago da.`, `Es ${es(k * st)} más que ${es(n - k * st)}.`));
    L[0].push(T(`It is ${en(k * st)} less than ${en(n + k * st)}.`, `${eu(n + k * st)} baino ${eu(k * st)} gutxiago da.`, `Es ${es(k * st)} menos que ${es(n + k * st)}.`));
  }
  if (n % 2 === 0 && n >= 4) L[1].push(T(`It is ${en(n / 2)} plus ${en(n / 2)}.`, `${eu(n / 2)} gehi ${eu(n / 2)} da.`, `Es ${es(n / 2)} más ${es(n / 2)}.`));
  for (let k = 1; k <= 9; k++) { const a2 = k * st, b2 = n - a2; if (b2 > a2) L[1].push(T(`It is ${en(a2)} plus ${en(b2)}.`, `${eu(a2)} gehi ${eu(b2)} da.`, `Es ${es(a2)} más ${es(b2)}.`)); }
  for (const l of L) { const seen = new Set(); for (let i = l.length - 1; i >= 0; i--) { if (seen.has(l[i][0])) l.splice(i, 1); else seen.add(l[i][0]); } }
  const self = new RegExp("\\b" + en(n).replace(/-/g, "[- ]") + "\\b", "i");   // a clue never names its own number
  return L.map((l) => l.filter((c) => c[1] && c[2] && !c[0].includes("zero") && !c[0].includes("minus -") && !self.test(c[0])).map((c) => c.map(cap)).slice(0, 9));
}

/** English example sentences (to put in order), 6 per level, each contains the number word. */
export function sentences(n) {
  const w = en(n), W = cap(w);
  return [
    [`I have ${w} stickers.`, `I see ${w} stars.`, `${W} birds are here.`, `We have ${w} toys.`, `There are ${w} cars.`, `I can count to ${w}.`],
    [`There are ${w} books in our class.`, `My team has ${w} points.`, `We bought ${w} red apples.`, `${W} children play in the park.`, `The bus has ${w} seats.`, `She puts ${w} cards on the table.`],
    [`In the big shop there are ${w} new bikes.`, `My friend counted ${w} fish in the river.`, `The teacher gave us ${w} pages to read.`, `We walked ${w} steps to the school.`, `They found ${w} shells on the beach.`, `The farmer has ${w} sheep in the green field.`],
  ];
}

const ITEM = (n) => [en(n), eu(n), es(n), n];
const range = (a, b, skip = []) => { const r = []; for (let n = a; n <= b; n++) if (!skip.includes(n)) r.push(n); return r; };
/** Topics of numbers added to 2nd year English: key, emoji, Basque and Spanish names, numbers. */
export const NUMBER_SETS = [
  { k: "n11", e: "🔟", eu: "11 eta 19 arteko zenbakiak", es: "Números del 11 al 19", nums: range(11, 19) },
  { k: "tens", e: "💯", eu: "Hamarrekoak: 20tik 100era", es: "Decenas: del 20 al 100", nums: [20, 30, 40, 50, 60, 70, 80, 90, 100] },
  { k: "n21", e: "🔢", eu: "21 eta 39 arteko zenbakiak", es: "Números del 21 al 39", nums: range(21, 39, [30]) },
  { k: "n41", e: "🔢", eu: "41 eta 59 arteko zenbakiak", es: "Números del 41 al 59", nums: range(41, 59, [50]) },
  { k: "n61", e: "🔢", eu: "61 eta 79 arteko zenbakiak", es: "Números del 61 al 79", nums: range(61, 79, [70]) },
  { k: "n81", e: "🔢", eu: "81 eta 99 arteko zenbakiak", es: "Números del 81 al 99", nums: range(81, 99, [90]) },
  { k: "big", e: "🏟️", eu: "Zenbaki handiak", es: "Números grandes", nums: [200, 300, 400, 500, 600, 700, 800, 900, 1000, 10000] },
];

export function build() {
  const sets = NUMBER_SETS.map((s) => ({ k: s.k, e: s.e, eu: s.eu, es: s.es, digits: true, items: s.nums.map(ITEM) }));
  const cl = {};
  for (const s of NUMBER_SETS) for (const n of s.nums) cl[en(n)] = { cl: clues(n), s: sentences(n) };
  return { sets, cl };
}
