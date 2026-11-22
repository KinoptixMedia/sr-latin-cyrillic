/**
 * sr-latin-cyrillic — Serbian Latin ⇄ Cyrillic transliteration.
 *
 * Serbian maps letter-for-letter between scripts, except for three Latin digraphs
 * (lj, nj, dž) that become single Cyrillic letters (љ, њ, џ). The hard part is
 * words where those pairs are two separate sounds: "konjugacija" is кон-југација,
 * "nadživeti" is над-живети. This library handles both, keeps foreign words,
 * emails and URLs intact, and preserves capitalization in both directions.
 */

const LAT_TO_CYR: Readonly<Record<string, string>> = {
  a: "а", b: "б", c: "ц", č: "ч", ć: "ћ", d: "д", đ: "ђ", e: "е", f: "ф",
  g: "г", h: "х", i: "и", j: "ј", k: "к", l: "л", m: "м", n: "н", o: "о",
  p: "п", r: "р", s: "с", š: "ш", t: "т", u: "у", v: "в", z: "з", ž: "ж",
};

const DIGRAPHS: Readonly<Record<string, string>> = { lj: "љ", nj: "њ", dž: "џ" };

const CYR_TO_LAT: Readonly<Record<string, string>> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", ђ: "đ", е: "e", ж: "ž", з: "z",
  и: "i", ј: "j", к: "k", л: "l", љ: "lj", м: "m", н: "n", њ: "nj", о: "o",
  п: "p", р: "r", с: "s", т: "t", ћ: "ć", у: "u", ф: "f", х: "h", ц: "c",
  ч: "č", џ: "dž", ш: "š",
};

/**
 * Word stems where lj / nj / dž are two separate letters, matched at the start
 * of a lowercased word. Prefixes nad-, pod-, od- before ž, and con-/in-/van-
 * before j cover nearly all real cases. Contributions welcome.
 */
export const DIGRAPH_EXCEPTIONS: readonly string[] = [
  // n + j
  "konjug", "konjunk", "konjunkt", "injek", "injunk", "vanjez", "vanjug", "tanjug",
  "injic", "konjektur",
  // d + ž
  "nadžanj", "nadživ", "nadžnj", "nadždr", "nadžul",
  "odžal", "odživ", "odžvak", "odžubor",
  "podžanr", "podžel", "podžup", "podžnj", "podžar", "podžeg",
  // l + j: no common Serbian cases; foreign names can be added via options.
];

const FOREIGN_LETTERS = /[qwxy]/i;
const URL_OR_EMAIL = /^(?:[a-z][\w+.-]*:\/\/|www\.)|@|\.(?:com|rs|net|org|io|dev|me|ba|hr|me)(?:\/|$)/i;

export type Script = "latin" | "cyrillic";

export interface ToCyrillicOptions {
  /** Extra stems where lj/nj/dž must stay split (case-insensitive, matched at word start). */
  exceptions?: readonly string[];
  /** Words to leave untouched, e.g. brand names ("Lipa Bar"). Case-sensitive, whole words. */
  keep?: readonly string[];
  /** Treat "dj" as "đ" (common in text typed without Serbian keyboards). Default false. */
  dj?: boolean;
}

const isUpper = (ch: string) => ch !== ch.toLowerCase() && ch === ch.toUpperCase();

function splitPoints(word: string, stems: readonly string[]): Set<number> {
  const lower = word.toLowerCase();
  const out = new Set<number>();
  for (const stem of stems) {
    const s = stem.toLowerCase();
    if (!lower.startsWith(s)) continue;
    for (let i = 0; i < s.length - 1; i++) if (DIGRAPHS[s.slice(i, i + 2)]) out.add(i);
  }
  return out;
}

function wordToCyrillic(word: string, opts: ToCyrillicOptions): string {
  if (FOREIGN_LETTERS.test(word) || opts.keep?.includes(word)) return word;
  const stems = opts.exceptions ? [...DIGRAPH_EXCEPTIONS, ...opts.exceptions] : DIGRAPH_EXCEPTIONS;
  const split = splitPoints(word, stems);
  let out = "";
  for (let i = 0; i < word.length; i++) {
    const pair = word.slice(i, i + 2).toLowerCase();
    const digraph = DIGRAPHS[pair] ?? (opts.dj && pair === "dj" ? "ђ" : undefined);
    if (digraph && !split.has(i)) {
      out += isUpper(word[i]) ? digraph.toUpperCase() : digraph;
      i++;
      continue;
    }
    const ch = word[i];
    const cyr = LAT_TO_CYR[ch.toLowerCase()];
    out += cyr === undefined ? ch : isUpper(ch) ? cyr.toUpperCase() : cyr;
  }
  return out;
}

/**
 * Serbian Latin → Cyrillic.
 * Foreign words (containing q, w, x or y), URLs and emails are left as they are.
 *
 * @example toCyrillic("Ražnjići i džem") // "Ражњићи и џем"
 */
export function toCyrillic(text: string, options: ToCyrillicOptions = {}): string {
  // Tokens: runs of non-whitespace. URLs/emails are skipped whole; inside other
  // tokens, letter runs are converted so "WhatsApp-om" → "WhatsApp-ом".
  return text.replace(/\S+/g, (token) => {
    if (URL_OR_EMAIL.test(token)) return token;
    return token.replace(/\p{L}+/gu, (w) => wordToCyrillic(w, options));
  });
}

/**
 * Serbian Cyrillic → Latin. Capitalization is preserved: "Љубав" → "Ljubav",
 * "ЉУБАВ" → "LJUBAV".
 */
export function toLatin(text: string): string {
  let out = "";
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const lat = CYR_TO_LAT[ch.toLowerCase()];
    if (lat === undefined) {
      out += ch;
      continue;
    }
    if (!isUpper(ch)) {
      out += lat;
      continue;
    }
    if (lat.length === 1) {
      out += lat.toUpperCase();
      continue;
    }
    // Digraph from an uppercase letter: all caps if the neighbours are caps.
    const next = text[i + 1] ?? "";
    const prev = text[i - 1] ?? "";
    const nextIsLetter = /\p{L}/u.test(next);
    const allCaps = nextIsLetter ? isUpper(next) : isUpper(prev);
    out += allCaps ? lat.toUpperCase() : lat[0].toUpperCase() + lat.slice(1);
  }
  return out;
}

/** Convert to the given script. */
export function transliterate(text: string, to: Script, options?: ToCyrillicOptions): string {
  return to === "cyrillic" ? toCyrillic(text, options) : toLatin(text);
}

const CYR_LETTER = /[Ѐ-ӿ]/u;
const LAT_LETTER = /[A-Za-zČčĆćĐđŠšŽž]/u;

/** Which script a text is written in. Useful for search and normalization. */
export function detectScript(text: string): Script | "mixed" | "none" {
  let cyr = 0;
  let lat = 0;
  for (const ch of text) {
    if (CYR_LETTER.test(ch)) cyr++;
    else if (LAT_LETTER.test(ch)) lat++;
  }
  if (!cyr && !lat) return "none";
  if (cyr && lat) {
    const share = cyr / (cyr + lat);
    if (share > 0.9) return "cyrillic";
    if (share < 0.1) return "latin";
    return "mixed";
  }
  return cyr ? "cyrillic" : "latin";
}

/**
 * Normalize any Serbian text to Latin, lowercased, for search and comparison.
 * "Ћевапи" and "ćevapi" both become "ćevapi".
 */
export function normalize(text: string): string {
  return toLatin(text).toLowerCase();
}
