#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { detectScript, toCyrillic, toLatin } from "./index.js";

const HELP = `Usage: sr-latin-cyrillic [--to cyr|lat] [text...]

Converts Serbian text between Latin and Cyrillic.
Without --to, the direction is detected from the input.
Without text arguments, reads from stdin.

  npx sr-latin-cyrillic "Dobro došli"        → Добро дошли
  npx sr-latin-cyrillic --to lat "Ћевапи"    → Ćevapi
  cat menu.txt | npx sr-latin-cyrillic --to cyr > meni.txt`;

const args = process.argv.slice(2);
if (args.includes("-h") || args.includes("--help")) {
  console.log(HELP);
  process.exit(0);
}

let to: "cyr" | "lat" | undefined;
const i = args.indexOf("--to");
if (i !== -1) {
  const v = args[i + 1];
  if (v !== "cyr" && v !== "lat") {
    console.error('--to must be "cyr" or "lat"');
    process.exit(1);
  }
  to = v;
  args.splice(i, 2);
}

const input = args.length ? args.join(" ") : readFileSync(0, "utf8");
const direction = to ?? (detectScript(input) === "cyrillic" ? "lat" : "cyr");
process.stdout.write(direction === "cyr" ? toCyrillic(input) : toLatin(input));
if (args.length) process.stdout.write("\n");
