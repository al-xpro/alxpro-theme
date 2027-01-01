import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { deflateSync, inflateSync } from "node:zlib";
import { chromium } from "playwright";
import { createHighlighter } from "shiki";
import { banner } from "../src/banner.ts";
import { dark, light, type Palette } from "../src/palette.ts";

/*
 * The README's hero, `images/glimmer.png`: the banner's lettering over the same
 * code in both themes, and a glimmer in the four colors passing across it. Run
 * `npm run hero` after changing a color.
 *
 * It's an animated PNG because it moves everywhere the README is read: the
 * Marketplace refuses SVG. `images/glimmer-still.png` is its first frame, for
 * readers who ask for less motion.
 */

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const W = 1600;
const H = 700;
/** Where the lettering sits. */
const LETTERS = { y: 72, height: 184 };
/** The part that moves; the rest is drawn once. It reaches the top corners so that Chrome
    gives it an alpha channel, like the first frame: every frame has to have the same format. */
const STRIP = { x: 0, y: 0, width: W, height: LETTERS.y + LETTERS.height };
const FRAMES = 40;
const FRAME_MS = 40;
const REST_MS = 2600;

const CODE = `type Props = { dark: boolean };

export function Theme({ dark }: Props) {
  const colors = 4; // one job each

  return <Editor jobs={colors} name="AlxPro" />;
}`;

const CELL = { w: 13, h: 24 };
function lettering(lines: string[]) {
  const g = 2.5;
  const { w, h } = CELL;
  let blocks = "";
  let strokes = "";
  lines.forEach((line, row) =>
    [...line].forEach((char, col) => {
      const x = col * w;
      const y = row * h;
      const cx = x + w / 2;
      const cy = y + h / 2;
      if (char === "█") blocks += `M${x} ${y}h${w + 0.4}v${h + 0.4}h${-w - 0.4}z`;
      else if (char === "═") strokes += `M${x} ${cy - g}h${w}M${x} ${cy + g}h${w}`;
      else if (char === "║") strokes += `M${cx - g} ${y}v${h}M${cx + g} ${y}v${h}`;
      else if (char === "╔") strokes += `M${x + w} ${cy - g}H${cx - g}V${y + h}M${x + w} ${cy + g}H${cx + g}V${y + h}`;
      else if (char === "╗") strokes += `M${x} ${cy - g}H${cx + g}V${y + h}M${x} ${cy + g}H${cx - g}V${y + h}`;
      else if (char === "╚") strokes += `M${x + w} ${cy + g}H${cx - g}V${y}M${x + w} ${cy - g}H${cx + g}V${y}`;
      else if (char === "╝") strokes += `M${x} ${cy + g}H${cx + g}V${y}M${x} ${cy - g}H${cx - g}V${y}`;
    })
  );
  return { blocks, strokes, width: Math.max(...lines.map((l) => [...l].length)) * w, height: lines.length * h };
}

const npm = await import(pathToFileURL(join(root, "npm/dist/index.js")).href);
const highlighter = await createHighlighter({ themes: [npm.alxproDark, npm.alxproLight], langs: ["tsx"] });

function half(p: Palette, lines: string[], side: 0 | 1) {
  const art = lettering(lines);
  const left = side * (W / 2);
  const x = left + (W / 2 - art.width) / 2;
  const y = LETTERS.y + (LETTERS.height - art.height) / 2;
  const four = [p.syntax.keyword, p.syntax.function, p.syntax.string, p.syntax.attribute];
  const id = p.type;
  const band = ["0", ".14", ".38", ".62", ".86", "1"]
    .map((offset, i) => `<stop offset="${offset}" stop-color="${four[Math.min(3, Math.max(0, i - 1))]}" stop-opacity="${i === 0 || i === 5 ? 0 : 1}"/>`)
    .join("");
  const shape = (paint: string, soft: number) =>
    `<path fill="${paint}" d="${art.blocks}"/><path fill="none" stroke="${paint}" stroke-width="1.8" opacity="${soft}" d="${art.strokes}"/>`;
  const html = highlighter.codeToHtml(CODE, { lang: "tsx", theme: p.slug });
  return `
    <div style="position:absolute;left:${left}px;top:0;width:${W / 2}px;height:${H}px;background:${p.ui.background}"></div>
    <svg style="position:absolute;left:0;top:0" width="${W}" height="${H}">
      <defs>
        <linearGradient id="base-${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.ui.strong}"/><stop offset="1" stop-color="${p.ui.strong}" stop-opacity=".42"/></linearGradient>
        <linearGradient id="band-${id}" class="band" data-x="${x}" gradientUnits="userSpaceOnUse">${band}</linearGradient>
      </defs>
      <g transform="translate(${x} ${y})">${shape(`url(#base-${id})`, 0.55)}${shape(`url(#band-${id})`, 0.9)}</g>
    </svg>
    <div class="code" style="left:${left + 76}px;top:${LETTERS.y + LETTERS.height + 56}px">${html}</div>`;
}

const page = `<!doctype html><meta charset="utf-8"><style>
  html,body{margin:0;background:transparent}
  #hero{position:relative;width:${W}px;height:${H}px;border-radius:20px;overflow:hidden}
  #hero::after{content:"";position:absolute;inset:0;border:2px solid #7f7f7f59;border-radius:20px}
  .code{position:absolute}.code pre{margin:0;background:none!important;font:500 24px/1.72 "Geist Mono",ui-monospace,monospace}.code code{font:inherit}
</style><div id="hero">${half(dark, banner.alxpro, 0)}${half(light, banner.theme, 1)}</div>
<script>
  /* The band leans forward and crosses the whole picture, so it leaves one half as it enters the other. */
  const BAND = 620, LEAN = 130;
  window.glimmer = (t) => {
    const ease = t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
    const at = -BAND - LEAN + (${W} + BAND + 2 * LEAN) * ease;
    for (const g of document.querySelectorAll(".band")) {
      const x = at - Number(g.dataset.x);
      g.setAttribute("x1", x); g.setAttribute("x2", x + BAND);
      g.setAttribute("y1", 0); g.setAttribute("y2", LEAN);
    }
  };
  glimmer(0);
</script>`;

/* An animated PNG is a PNG whose later frames are `fdAT` chunks, each placed by an `fcTL`. */
const CRC = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc = (data: Buffer) => {
  let c = 0xffffffff;
  for (const byte of data) c = CRC[(c ^ byte) & 255]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
function chunk(type: string, data: Buffer) {
  const body = Buffer.concat([Buffer.from(type, "latin1"), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc(body), body.length + 4);
  return out;
}
function read(png: Buffer) {
  const data: Buffer[] = [];
  let header = Buffer.alloc(0);
  for (let i = 8; i < png.length; ) {
    const size = png.readUInt32BE(i);
    const type = png.toString("latin1", i + 4, i + 8);
    const body = png.subarray(i + 8, i + 8 + size);
    if (type === "IHDR") header = Buffer.from(body);
    if (type === "IDAT") data.push(body);
    i += size + 12;
  }
  return { header, data: deflateSync(inflateSync(Buffer.concat(data)), { level: 9 }) };
}
function animate(first: Buffer, rest: Buffer[], box: typeof STRIP) {
  const base = read(first);
  const frames = rest.map(read);
  for (const f of frames) {
    if (!f.header.subarray(8).equals(base.header.subarray(8))) throw new Error("the frames' pixel formats differ");
  }
  let sequence = 0;
  const control = (w: number, h: number, x: number, y: number, ms: number) => {
    const b = Buffer.alloc(26);
    [sequence++, w, h, x, y].forEach((v, i) => b.writeUInt32BE(v, i * 4));
    b.writeUInt16BE(ms, 20);
    b.writeUInt16BE(1000, 22);
    return chunk("fcTL", b);
  };
  const count = Buffer.alloc(8);
  count.writeUInt32BE(frames.length + 1, 0);
  const parts = [first.subarray(0, 8), chunk("IHDR", base.header), chunk("acTL", count), control(W, H, 0, 0, REST_MS), chunk("IDAT", base.data)];
  for (const f of frames) {
    parts.push(control(box.width, box.height, box.x, box.y, FRAME_MS));
    const numbered = Buffer.alloc(4);
    numbered.writeUInt32BE(sequence++, 0);
    parts.push(chunk("fdAT", Buffer.concat([numbered, f.data])));
  }
  return Buffer.concat([...parts, chunk("IEND", Buffer.alloc(0))]);
}

const browser = await chromium.launch({ channel: "chrome" }).catch(() => chromium.launch());
try {
  const tab = await browser.newPage({ viewport: { width: W, height: H } });
  await tab.setContent(page);
  if (!(await tab.evaluate(() => document.fonts.check('500 24px "Geist Mono"')))) throw new Error("install Geist Mono first: brew install --cask font-geist-mono");
  const still = await tab.screenshot({ omitBackground: true });
  const moving: Buffer[] = [];
  for (let i = 1; i <= FRAMES; i++) {
    await tab.evaluate((t) => (window as unknown as { glimmer(t: number): void }).glimmer(t), i / FRAMES);
    moving.push(await tab.screenshot({ omitBackground: true, clip: STRIP }));
  }
  mkdirSync(join(root, "images"), { recursive: true });
  const { header, data } = read(still);
  writeFileSync(join(root, "images/glimmer-still.png"), Buffer.concat([still.subarray(0, 8), chunk("IHDR", header), chunk("IDAT", data), chunk("IEND", Buffer.alloc(0))]));
  writeFileSync(join(root, "images/glimmer.png"), animate(still, moving, STRIP));
  console.log(`Wrote images/glimmer.png (${Math.round(readFileSync(join(root, "images/glimmer.png")).length / 1024)} KB, ${FRAMES + 1} frames) and its still.`);
} finally {
  await browser.close();
}
