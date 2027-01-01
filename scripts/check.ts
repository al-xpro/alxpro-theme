import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dark, light, palettes, type Hex, type Palette } from "../src/palette.ts";
import { banner } from "../src/banner.ts";

/*
 * Checks the themes say what the palette means them to:
 *
 * - every color that draws text keeps WCAG AA (4.5:1) against its background;
 * - a terminal badge — a word printed on a colored background, like Jest's
 *   PASS — is readable in the background's own color, which is what such a
 *   badge's text becomes when it's printed in inverse video;
 * - the generated files parse, and on macOS every Terminal.app color
 *   unarchives with AppKit to exactly the palette's value;
 * - the npm package loads in Shiki and colors code with the palette, and the
 *   npm package carries the extension's version.
 *
 * Exits non-zero on the first theme that fails anything, after listing it all.
 */

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const AA = 4.5;

function luminance(hex: Hex) {
  const channel = (i: number) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

export function contrast(a: Hex, b: Hex) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const ANSI = [
  "black", "red", "green", "yellow", "blue", "magenta", "cyan", "white",
  "brightBlack", "brightRed", "brightGreen", "brightYellow",
  "brightBlue", "brightMagenta", "brightCyan", "brightWhite",
];

/** The ANSI colors that sit near the background by convention, so aren't text. */
const nearBackground = (p: Palette) => (p.type === "dark" ? [0] : [7, 15]);

const failures: string[] = [];
function expect(ok: boolean, message: string) {
  if (!ok) failures.push(message);
}

for (const p of palettes) {
  const { syntax, terminal, ui } = p;

  for (const [role, color] of Object.entries(syntax)) {
    const ratio = contrast(color, ui.background);
    expect(ratio >= AA, `${p.name}: syntax.${role} ${color} is ${ratio.toFixed(2)}:1 on ${ui.background}`);
  }

  const ratio = contrast(terminal.foreground, terminal.background);
  expect(ratio >= AA, `${p.name}: terminal foreground is ${ratio.toFixed(2)}:1`);
  terminal.ansi.forEach((color, i) => {
    if (nearBackground(p).includes(i)) return;
    const text = contrast(color, terminal.background);
    expect(text >= AA, `${p.name}: ${ANSI[i]} ${color} is ${text.toFixed(2)}:1 on ${terminal.background}`);
  });
  /* Badges: black text in the dark theme, white in the light one. */
  terminal.ansi.slice(1, 7).forEach((color, i) => {
    const badge = contrast(terminal.background, color);
    expect(badge >= AA, `${p.name}: badge text on ${ANSI[i + 1]} ${color} is ${badge.toFixed(2)}:1`);
  });

  const pairs: [string, Hex, Hex][] = [
    ["ui.text", ui.text, ui.background],
    ["ui.muted", ui.muted, ui.background],
    ["ui.muted on surface", ui.muted, ui.surface],
    ["ui.accent (links)", ui.accent, ui.background],
    ["ui.error", ui.error, ui.background],
    ["ui.warning", ui.warning, ui.background],
    ["ui.onAccent on accent", ui.onAccent, ui.accent],
    ["ui.onButton on button", ui.onButton, ui.button],
    ["ui.strong on active row", ui.strong, ui.active],
    ["inline code", ui.strong, ui.code],
    ["debugging status bar", ui.background, ui.warning],
  ];
  for (const [name, fg, bg] of pairs) {
    const r = contrast(fg, bg);
    expect(r >= AA, `${p.name}: ${name} is ${r.toFixed(2)}:1`);
  }

  /* The generated files parse, and the VS Code theme is this palette's. */
  const theme = JSON.parse(readFileSync(join(root, "themes/vscode", `${p.slug}.json`), "utf8"));
  expect(theme.colors["editor.background"] === ui.background, `${p.name}: themes/ is stale, run npm run build`);
  JSON.parse(readFileSync(join(root, "themes/windows-terminal", `${p.slug}.json`), "utf8"));

  /* The Markdown preview's code blocks: scoped to this theme, in its syntax colors only. */
  const preview = readFileSync(join(root, "themes/vscode/markdown-preview.css"), "utf8");
  const block = preview.split(`/* ${p.name} */`)[1]?.split(/\/\* AlxPro /)[0] ?? "";
  expect(block.includes(`body[data-vscode-theme-id="${p.name}"]`), `${p.name}: the preview stylesheet has no rules for it`);
  const syntaxColors = new Set(Object.values(syntax).map((c) => c.toUpperCase()));
  for (const c of block.match(/#[0-9A-Fa-f]{6}\b/g) ?? []) {
    expect(syntaxColors.has(c.toUpperCase()), `${p.name}: the preview stylesheet uses ${c}, which isn't a syntax color`);
  }

  if (process.platform === "darwin") {
    const file = join(root, "themes/terminal-app", `${p.name}.terminal`);
    const output = execFileSync("swift", [join(root, "scripts/verify-terminal-app.swift"), file], {
      encoding: "utf8",
    });
    const read = new Map(output.trim().split("\n").map((line) => line.split(" ") as [string, string]));
    const names = ["Black", "Red", "Green", "Yellow", "Blue", "Magenta", "Cyan", "White"];
    const expected: [string, Hex][] = [
      ...terminal.ansi.map((hex, i): [string, Hex] => [`ANSI${i < 8 ? "" : "Bright"}${names[i % 8]}Color`, hex]),
      ["BackgroundColor", terminal.background],
      ["TextColor", terminal.foreground],
      ["CursorColor", terminal.cursor],
      ["SelectionColor", terminal.selection],
    ];
    for (const [key, hex] of expected) {
      expect(read.get(key) === hex.toUpperCase(), `${p.name}: Terminal.app ${key} reads back as ${read.get(key)}, not ${hex}`);
    }
  }
}

/* The npm package, as a site would use it: Shiki loads both themes and colors a line with them. */
const npm = await import(pathToFileURL(join(root, "npm/dist/index.js")).href);
const { createHighlighter } = await import("shiki");
const highlighter = await createHighlighter({ themes: [npm.alxproDark, npm.alxproLight, npm.classic.dark, npm.classic.light], langs: ["tsx"] });
for (const p of palettes) {
  const [line] = highlighter.codeToTokens('const name = "x";', { lang: "tsx", theme: p.slug }).tokens;
  const color = (text: string) => line.find((t) => t.content.includes(text))?.color?.toUpperCase();
  expect(color("const") === p.syntax.keyword, `npm: Shiki colors \`const\` ${color("const")} in ${p.slug}`);
  expect(color("x") === p.syntax.string, `npm: Shiki colors a string ${color("x")} in ${p.slug}`);
}
for (const p of [dark, light]) {
  expect(npm.terminal[p.type].red === p.terminal.ansi[1], `npm: terminal.${p.type}.red isn't the palette's`);
}

/* Code uses alxpro.com's four service colors and nothing else with a hue; red and green are for changes. */
const gray = (hex: Hex) => new Set([hex.slice(1, 3), hex.slice(3, 5), hex.slice(5, 7)]).size === 1;
const SERVICES: Record<Palette["type"], Hex[]> = {
  dark: ["#BF7AF0", "#52A8FF", "#0BC6B4", "#F2A20D"],
  light: ["#781FBB", "#0068D6", "#08796E", "#A35200"],
};
for (const p of [dark, light]) {
  for (const [role, color] of Object.entries(p.syntax) as [string, Hex][]) {
    const change = role === "inserted" || role === "deleted";
    expect(change || gray(color) || SERVICES[p.type].includes(color), `${p.name}: syntax.${role} ${color} isn't one of the site's colors`);
  }
}
const versions = ["package.json", "npm/package.json"].map((f) => JSON.parse(readFileSync(join(root, f), "utf8")).version);
expect(versions[0] === versions[1], `npm/package.json is ${versions[1]}, the extension ${versions[0]}: run npm run build`);
const { contributes } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
expect(contributes["markdown.previewStyles"]?.includes("./themes/vscode/markdown-preview.css"), "package.json doesn't contribute the Markdown preview's stylesheet");

/* install.sh runs alone through `curl | bash`, so it carries its own copy of the banner. */
const installer = readFileSync(join(root, "install.sh"), "utf8");
for (const line of [...banner.alxpro, ...banner.theme]) {
  expect(installer.includes(`"${line}"`), `install.sh's banner differs from src/banner.ts at: ${line.trim()}`);
}

if (failures.length) {
  console.error(`✖ ${failures.length} problem(s):\n${failures.map((f) => `  ${f}`).join("\n")}`);
  process.exit(1);
}
console.log(
  `✓ Contrast, badges and generated files check out${process.platform === "darwin" ? ", Terminal.app colors read back exactly" : ""}.`
);
