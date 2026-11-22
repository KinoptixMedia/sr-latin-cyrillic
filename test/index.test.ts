import { test } from "node:test";
import assert from "node:assert/strict";
import { detectScript, normalize, toCyrillic, toLatin, transliterate } from "../src/index.ts";

test("basic Latin → Cyrillic", () => {
  assert.equal(toCyrillic("Dobro došli u Beograd"), "Добро дошли у Београд");
  assert.equal(toCyrillic("Ćevapi, ražnjići i čorba"), "Ћевапи, ражњићи и чорба");
  assert.equal(toCyrillic("Đurđevdan"), "Ђурђевдан");
});

test("digraphs in lower, title and upper case", () => {
  assert.equal(toCyrillic("ljubav njiva džem"), "љубав њива џем");
  assert.equal(toCyrillic("Ljubav Njiva Džem"), "Љубав Њива Џем");
  assert.equal(toCyrillic("LJUBAV NJIVA DŽEM"), "ЉУБАВ ЊИВА ЏЕМ");
  assert.equal(toCyrillic("Ljubljana"), "Љубљана");
});

test("words where lj/nj/dž are two letters", () => {
  assert.equal(toCyrillic("konjugacija"), "конјугација");
  assert.equal(toCyrillic("konjunkcija"), "конјункција");
  assert.equal(toCyrillic("Injekcija"), "Инјекција");
  assert.equal(toCyrillic("vanjezički"), "ванјезички");
  assert.equal(toCyrillic("Tanjug"), "Танјуг");
  assert.equal(toCyrillic("nadživeti"), "надживети");
  assert.equal(toCyrillic("odžaliti"), "оджалити");
  assert.equal(toCyrillic("podžanr"), "поджанр");
});

test("custom exceptions, kept words and dj option", () => {
  assert.equal(toCyrillic("Konjic", { exceptions: ["konjic"] }), "Конјиц");
  assert.equal(toCyrillic("Lipa Bar je otvoren", { keep: ["Lipa", "Bar"] }), "Lipa Bar је отворен");
  assert.equal(toCyrillic("Djordje", { dj: true }), "Ђорђе");
  assert.equal(toCyrillic("Djordje"), "Дјордје");
});

test("foreign words, URLs and emails are preserved", () => {
  assert.equal(toCyrillic("Pišite na WhatsApp-om"), "Пишите на WhatsApp-ом");
  assert.equal(toCyrillic("Pišite na info@lipa.rs"), "Пишите на info@lipa.rs");
  assert.equal(toCyrillic("Sajt: https://lipa.rs/meni"), "Сајт: https://lipa.rs/meni");
  assert.equal(toCyrillic("www.lipa.rs"), "www.lipa.rs");
  assert.equal(toCyrillic("Express taxi"), "Express taxi");
});

test("numbers, punctuation and whitespace pass through", () => {
  assert.equal(toCyrillic("Pon–Pet 08:00–22:00, 1.100 din."), "Пон–Пет 08:00–22:00, 1.100 дин.");
  assert.equal(toCyrillic("  dva\n\treda "), "  два\n\tреда ");
});

test("Cyrillic → Latin with capitalization", () => {
  assert.equal(toLatin("Добро дошли"), "Dobro došli");
  assert.equal(toLatin("Љубав"), "Ljubav");
  assert.equal(toLatin("ЉУБАВ"), "LJUBAV");
  assert.equal(toLatin("ЊЕГОШ и Џон"), "NJEGOŠ i Džon");
  assert.equal(toLatin("Ђурђевдан"), "Đurđevdan");
  assert.equal(toLatin("ЏЕМ"), "DŽEM");
  assert.equal(toLatin("Љ."), "Lj.");
});

test("round trips", () => {
  for (const s of [
    "Ražnjići sa kajmakom, ljuta paprika i domaći džem od šljiva",
    "Konjugacija glagola i nadživeti",
    "NJIVA I LJUBAV",
  ]) {
    assert.equal(toLatin(toCyrillic(s)), s);
  }
});

test("transliterate, detectScript, normalize", () => {
  assert.equal(transliterate("šljiva", "cyrillic"), "шљива");
  assert.equal(transliterate("шљива", "latin"), "šljiva");
  assert.equal(detectScript("Ћевапи"), "cyrillic");
  assert.equal(detectScript("Ćevapi"), "latin");
  assert.equal(detectScript("Ћевапи i ćevapi"), "mixed");
  assert.equal(detectScript("123 !"), "none");
  assert.equal(normalize("ЋЕВАПИ"), normalize("Ćevapi"));
});
