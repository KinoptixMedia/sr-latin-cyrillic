# Contributing

The most valuable contribution is a word that transliterates wrong.

## Adding a digraph exception
If `lj`, `nj` or `dž` in a word should stay two letters:

1. Add the shortest stem that is safe at the start of the word to `DIGRAPH_EXCEPTIONS` in
   `src/index.ts` (e.g. `konjug` covers *konjugacija*, *konjugovati*).
2. Make sure the stem doesn't also start a word where the digraph is real.
3. Add a test in `test/index.test.ts`.

```bash
npm install
npm test
npm run build
```

## Other changes
Keep the library dependency-free and the API small. Open an issue first for anything that
changes existing output, since people rely on it for stored text.
