# sr-latin-cyrillic

Serbian Latin ⇄ Cyrillic transliteration that gets the hard cases right.

```js
import { toCyrillic, toLatin } from "sr-latin-cyrillic";

toCyrillic("Ražnjići i džem od šljiva"); // "Ражњићи и џем од шљива"
toCyrillic("konjugacija, nadživeti");    // "конјугација, надживети"
toCyrillic("Pišite na WhatsApp ili info@lipa.rs");
// "Пишите на WhatsApp или info@lipa.rs"

toLatin("ЉУБАВ и Џон");                   // "LJUBAV i Džon"
```

Zero dependencies, about 4 kB, TypeScript types included, works in Node and the browser.

## Why another transliterator

Serbian is written in both scripts, and converting between them is *almost* a lookup table.
Most libraries stop there and get these wrong:

| Problem | Naive result | This library |
| --- | --- | --- |
| `lj`, `nj`, `dž` are single letters | `љ` ✓ | `љ` ✓ |
| …except when they aren't: **konjugacija**, **injekcija**, **nadživeti**, **podžanr** | `коњугација` ✗ | `конјугација` ✓ |
| Capitals: **Ljubav** vs **LJUBAV** | `Љубав`, `ЉУбав` ✗ | `Љубав`, `ЉУБАВ` ✓ |
| Cyrillic → Latin capitals: **Џон**, **ЏЕМ** | `DŽon`, `DžEM` ✗ | `Džon`, `DŽEM` ✓ |
| Brand names, URLs, emails | `ВхатсАпп`, `инфо@липа.рс` ✗ | kept as is ✓ |

## Install

```bash
npm install sr-latin-cyrillic
```

## API

### `toCyrillic(text, options?)`

Latin → Cyrillic. Words containing q, w, x or y (which don't exist in Serbian), URLs and emails
are left untouched.

Options:

- `exceptions: string[]`: extra word stems where `lj`/`nj`/`dž` must stay split,
  e.g. `["konjic"]` for the town Konjic.
- `keep: string[]`: exact words to leave in Latin, e.g. brand names: `["Lipa"]`.
- `dj: boolean`: treat `dj` as `đ` (`Djordje` → `Ђорђе`), for text typed on keyboards without
  Serbian letters. Off by default because `dj` is a real pair in words like *podjednako*.

### `toLatin(text)`

Cyrillic → Latin, preserving title case and all caps for `Lj`/`Nj`/`Dž`.

### `transliterate(text, "latin" | "cyrillic", options?)`

Either direction.

### `detectScript(text)`

Returns `"latin"`, `"cyrillic"`, `"mixed"` or `"none"`.

### `normalize(text)`

Latin and lowercase, for search: `normalize("ЋЕВАПИ") === normalize("Ćevapi")`.

### `DIGRAPH_EXCEPTIONS`

The built-in list of stems where digraphs are split.

## CLI

```bash
npx sr-latin-cyrillic "Dobro došli"           # Добро дошли
npx sr-latin-cyrillic --to lat "Ћевапи"       # Ćevapi
cat jelovnik.txt | npx sr-latin-cyrillic --to cyr > јеловник.txt
```

Without `--to`, the direction is detected from the input.

## Contributing

Found a word that comes out wrong? Open an issue or a PR that adds the stem to
`DIGRAPH_EXCEPTIONS` in `src/index.ts` and a test case in `test/index.test.ts`.

```bash
npm install
npm test
npm run build
```

## Used by

- [balkan-business-starter](https://github.com/KinoptixMedia/balkan-business-starter): Next.js
  websites for local businesses with automatic Latin and Cyrillic versions.

## License

MIT. Made in Belgrade by [Kinoptix Media](https://github.com/KinoptixMedia).
