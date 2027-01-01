import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { createHighlighter } from "shiki";
import { dark, light } from "../src/palette.ts";

/*
 * The README's demo, `images/demo.webp`: three code blocks, each color's job lit
 * in turn, and a glimmer that repaints them from dark to light and back. Run
 * `npm run demo` after changing a color; it needs `img2webp` (`brew install webp`)
 * and a connection, for the fonts.
 *
 * It's an animated image because GitHub removes videos from a README and the
 * Marketplace refuses SVG. `images/demo-still.png` is for readers who ask for less
 * motion. `npm run demo -- --video <folder>` writes 60 frames a second instead, to
 * encode as a video.
 */

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const W = 1600;
const H = 900;

const BLOCKS = [
  {
    path: "components/card.tsx", label: "TSX", lang: "tsx", x: 40, y: 40, w: 900, h: 732,
    code: `import { useState } from "react";

type Props = { title: string; price: number };

export function Card({ title, price }: Props) {
  const [annual, setAnnual] = useState(true);
  const total = annual ? price * 12 : price;

  return (
    <article className="card" data-annual={annual}>
      <h3>{title}</h3>
      <Price value={total} currency="USD" />
      <button onClick={() => setAnnual(!annual)}>
        {annual ? "Yearly" : "Monthly"}
      </button>
    </article>
  );
}`,
  },
  {
    path: "app/globals.css", label: "CSS", lang: "css", x: 964, y: 40, w: 596, h: 416,
    code: `.card {
  display: grid;
  gap: 1.5rem;
  color: var(--text);
}

.card:hover {
  scale: 1.02;
}`,
  },
  {
    path: "Terminal", label: "ZSH", lang: "bash", x: 964, y: 480, w: 596, h: 292,
    code: `pnpm create next-app my-site
cd my-site && pnpm dev
git commit -m "Four colors"
git push && vercel deploy --prod`,
  },
];

/* Each color's job, in the order the demo lights them. */
const JOBS = [
  ["keyword", "Purple", "the language's own words"],
  ["function", "Blue", "what has a name"],
  ["string", "Teal", "values"],
  ["attribute", "Amber", "props"],
] as const;

const npm = await import(pathToFileURL(join(root, "npm/dist/index.js")).href);
const highlighter = await createHighlighter({ themes: [npm.alxproDark, npm.alxproLight], langs: ["tsx", "css", "bash"] });
const blocks = BLOCKS.map((b) => {
  const lines = (theme: string) => highlighter.codeToTokens(b.code, { lang: b.lang as "tsx", theme }).tokens;
  const inLight = lines("alxpro-light");
  return {
    ...b,
    lines: lines("alxpro-dark").map((line, row) => {
      /* The two themes cut a line at the same places; its characters are the safe way to match them. */
      const other = inLight[row]!.flatMap((t) => [...t.content].map(() => t.color!));
      let col = 0;
      return line.map((t) => {
        const token = { text: t.content, col, dark: t.color!, light: other[col]!, italic: ((t.fontStyle ?? 0) & 1) === 1 };
        col += [...t.content].length;
        return token;
      });
    }),
  };
});

const video = process.argv.indexOf("--video");
const scene = {
  W, H, blocks, square: video > 0,
  jobs: JOBS.map(([role, name, what]) => ({ color: dark.syntax[role], name, what })),
  dark: { page: "#000000", block: "#0A0A0A", border: "#242424", text: dark.ui.text, muted: dark.ui.muted },
  light: { page: "#FAFAFA", block: "#FFFFFF", border: light.ui.border, text: light.ui.text, muted: light.ui.muted },
};

/* Runs in the page. `draw(t)` paints the moment `t`, in seconds. */
function setup(s: typeof scene) {
  const { W, H } = s;
  const sheet = () => {
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    return [c, c.getContext("2d")!] as const;
  };
  const clamp = (x: number) => Math.min(1, Math.max(0, x));
  const ease = (x: number) => ((x = clamp(x)) < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
  const SIZE = 22.5;
  const LEAD = 35.5;
  const mono = (weight = 500) => `${weight} ${SIZE}px "Geist Mono"`;

  type Look = { page: string; block: string; border: string; text: string; muted: string };
  const paint = (look: Look, color: (t: { dark: string; light: string }) => string, alpha: (t: { dark: string }) => number, chrome = true) => {
    const [c, g] = sheet();
    if (chrome) {
      g.fillStyle = look.page;
      g.fillRect(0, 0, W, H);
    }
    g.textBaseline = "alphabetic";
    for (const b of s.blocks) {
      if (chrome) {
        g.beginPath();
        g.roundRect(b.x + 0.75, b.y + 0.75, b.w - 1.5, b.h - 1.5, 14);
        g.fillStyle = look.block;
        g.fill();
        g.lineWidth = 1.5;
        g.strokeStyle = look.border;
        g.stroke();
        g.fillStyle = look.border;
        g.fillRect(b.x, b.y + 54, b.w, 1.5);
        g.fillStyle = look.muted;
        g.font = '400 19px "Geist Mono"';
        g.fillText(b.path, b.x + 28, b.y + 34);
        g.textAlign = "right";
        g.fillText(b.label, b.x + b.w - 28, b.y + 34);
        g.textAlign = "left";
      }
      g.font = mono();
      const cell = g.measureText("m").width;
      b.lines.forEach((line, row) => {
        for (const t of line) {
          g.font = (t.italic ? "italic " : "") + mono();
          g.globalAlpha = alpha(t);
          g.fillStyle = color(t);
          g.fillText(t.text, b.x + 28 + t.col * cell, b.y + 54 + 47 + row * LEAD);
        }
      });
      g.globalAlpha = 1;
    }
    return c;
  };

  const DARK = paint(s.dark, (t) => t.dark, () => 1);
  const LIGHT = paint(s.light, (t) => t.light, () => 1);
  const PLAIN = paint(s.dark, () => "#6B6B6B", () => 1);
  const LIT = s.jobs.map((j) => paint(s.dark, (t) => t.dark, (t) => (t.dark.toUpperCase() === j.color.toUpperCase() ? 1 : 0.2)));
  const FLASH = { onDark: paint(s.dark, () => "#FFFFFF", () => 1, false), onLight: paint(s.light, () => "#000000", () => 1, false) };

  const [view, g] = sheet();
  document.body.append(view);
  const [veil, v] = sheet();

  /* One caption leaves before the next arrives: they share a place. */
  const caption = (strong: string, rest: string, look: Look, dot: string | null, presence: number) => {
    const a = clamp(presence * 2 - 1);
    if (a <= 0.003) return;
    g.save();
    g.globalAlpha = a;
    g.textBaseline = "alphabetic";
    g.font = '600 30px "Geist"';
    const w1 = g.measureText(strong).width;
    g.font = '400 30px "Geist"';
    const gap = rest ? 14 : 0;
    const w2 = rest ? g.measureText(rest).width : 0;
    const lead = dot ? 34 : 0;
    let x = (W - lead - w1 - gap - w2) / 2;
    if (dot) {
      g.fillStyle = dot;
      g.beginPath();
      g.arc(x + 9, 838, 9, 0, 7);
      g.fill();
    }
    x += lead;
    g.font = '600 30px "Geist"';
    g.fillStyle = look.text;
    g.fillText(strong, x, 848);
    g.font = '400 30px "Geist"';
    g.fillStyle = look.muted;
    g.fillText(rest, x + w1 + gap, 848);
    g.restore();
  };

  /* A glimmer repaints `from` into `to`: a slanted edge with light ahead of it. */
  const LEAN = 190;
  const sweep = (from: HTMLCanvasElement, to: HTMLCanvasElement, p: number, lit: HTMLCanvasElement, onLight: boolean) => {
    const at = -LEAN + (W + 2 * LEAN + 260) * ease(p) - 60;
    const edge = (x: number, c: CanvasRenderingContext2D) => {
      c.beginPath();
      c.moveTo(-10, -10);
      c.lineTo(x + LEAN, -10);
      c.lineTo(x - LEAN, H + 10);
      c.lineTo(-10, H + 10);
      c.closePath();
    };
    g.drawImage(from, 0, 0);
    g.save();
    edge(at, g);
    g.clip();
    g.drawImage(to, 0, 0);
    g.restore();
    /* Across the edge: a gradient perpendicular to the slant. */
    const k = (2 * LEAN) / H;
    const n = Math.hypot(1, k);
    const across = (c: CanvasRenderingContext2D, before: number, after: number, stops: [number, string][]) => {
      const ux = 1 / n;
      const uy = k / n;
      const f = c.createLinearGradient(at - before * ux, H / 2 - before * uy, at + after * ux, H / 2 + after * uy);
      for (const [o, color] of stops) f.addColorStop(o, color);
      return f;
    };
    /* The code flares just ahead of the edge and cools just behind it. */
    v.globalCompositeOperation = "source-over";
    v.clearRect(0, 0, W, H);
    v.drawImage(lit, 0, 0);
    v.globalCompositeOperation = "destination-in";
    v.fillStyle = across(v, 70, 210, [[0, "rgba(0,0,0,0)"], [0.25, "rgba(0,0,0,1)"], [1, "rgba(0,0,0,0)"]]);
    v.fillRect(0, 0, W, H);
    g.save();
    g.beginPath();
    g.rect(0, 0, W, H);
    g.clip();
    if (!onLight) {
      g.shadowColor = "rgba(255,255,255,.75)";
      g.shadowBlur = 16;
    }
    g.drawImage(veil, 0, 0);
    g.restore();
    /* The edge itself carries the four colors, top to bottom. */
    const beam = g.createLinearGradient(at + LEAN, 0, at - LEAN, H);
    s.jobs.forEach((j, i) => beam.addColorStop(0.08 + (i * 0.84) / 3, j.color));
    g.save();
    g.lineCap = "round";
    g.strokeStyle = beam;
    for (const [width, a] of [[70, 0.05], [34, 0.08], [12, 0.16], [2.5, 0.95]] as const) {
      g.globalAlpha = a;
      g.lineWidth = width;
      g.beginPath();
      g.moveTo(at + LEAN, 0);
      g.lineTo(at - LEAN, H);
      g.stroke();
    }
    g.restore();
  };

  /* The story, in seconds. It starts on the finished theme, for whoever only sees the first frame. */
  const T = { jobs: 1.3, job: 1.25, fade: 0.24, toLight: 6.9, sweep: 1.75, toPlain: 11, toDark: 13.2, end: 15.2 };
  const draw = (t: number) => {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.clearRect(0, 0, W, H);
    const swap = (start: number) => clamp((t - start) / T.sweep);
    const half = (p: number) => clamp((p - 0.42) / 0.16);
    const P = s.dark;
    if (t < T.toLight) {
      g.drawImage(DARK, 0, 0);
      let rest = 1;
      s.jobs.forEach((j, i) => {
        const from = T.jobs + i * T.job;
        const a = Math.min(clamp((t - from) / T.fade), 1 - clamp((t - from - T.job) / T.fade));
        if (a <= 0) return;
        /* Each look covers the one before it, so two that cross never let the full theme flash through. */
        g.globalAlpha = i > 0 && t - from < T.fade ? clamp((t - from) / T.fade) : a;
        g.drawImage(LIT[i]!, 0, 0);
        g.globalAlpha = 1;
        caption(j.name, j.what, P, j.color, a);
        rest = Math.min(rest, 1 - a);
      });
      const busy = t > T.jobs && t < T.jobs + T.job * s.jobs.length;
      caption("AlxPro Dark", "", P, null, busy ? (t < T.jobs + T.fade ? rest : 0) : rest);
    } else if (t < T.toPlain) {
      const p = swap(T.toLight);
      if (p < 1) sweep(DARK, LIGHT, p, FLASH.onDark, false);
      else g.drawImage(LIGHT, 0, 0);
      caption("AlxPro Dark", "", P, null, 1 - half(p));
      caption("AlxPro Light", "", s.light, null, half(p));
    } else if (t < T.toDark) {
      const p = swap(T.toPlain);
      if (p < 1) sweep(LIGHT, PLAIN, p, FLASH.onLight, true);
      else g.drawImage(PLAIN, 0, 0);
      caption("AlxPro Light", "", s.light, null, 1 - half(p));
      caption("Plain code", "", P, null, half(p));
    } else {
      const p = swap(T.toDark);
      if (p < 1) sweep(PLAIN, DARK, p, FLASH.onDark, false);
      else g.drawImage(DARK, 0, 0);
      caption("Plain code", "", P, null, 1 - half(p));
      caption("AlxPro Dark", "", P, null, half(p));
    }
    if (s.square) return view.toDataURL("image/png");
    /* Rounded, with a hairline that shows on any page. */
    g.globalCompositeOperation = "destination-in";
    g.beginPath();
    g.roundRect(0, 0, W, H, 22);
    g.fill();
    g.globalCompositeOperation = "source-over";
    g.beginPath();
    g.roundRect(1, 1, W - 2, H - 2, 21);
    g.lineWidth = 2;
    g.strokeStyle = "rgba(127,127,127,.35)";
    g.stroke();
    return view.toDataURL("image/png");
  };
  Object.assign(window, { draw, END: T.end, STILL: T.toLight + T.sweep * 0.5 });
}

const fps = video > 0 ? 60 : 25;
const folder = video > 0 ? process.argv[video + 1]! : mkdtempSync(join(tmpdir(), "alxpro-demo-"));
mkdirSync(folder, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" }).catch(() => chromium.launch());
type Page = typeof globalThis & { draw(t: number): string; END: number; STILL: number };
const open = async () => {
  const tab = await browser.newPage();
  await tab.setContent(`<!doctype html><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400;600&family=Geist+Mono:ital,wght@0,400;0,500;1,500&display=block"><style>body{margin:0}</style>`, { waitUntil: "load" });
  /* A canvas doesn't wait for a font, and says nothing when it draws with another. */
  const found = await tab.evaluate(async () => (await Promise.all(['500 22px "Geist Mono"', 'italic 500 22px "Geist Mono"', '400 19px "Geist Mono"', '600 30px "Geist"', '400 30px "Geist"'].map((f) => document.fonts.load(f)))).every((f) => f.length > 0));
  if (!found) throw new Error("Geist didn't load: is there a connection?");
  await tab.addScriptTag({ content: `var __name = (f) => f; (${setup.toString()})(${JSON.stringify(scene)})` });
  return tab;
};
const png = (data: string) => Buffer.from(data.slice(data.indexOf(",") + 1), "base64");
try {
  const tabs = await Promise.all(Array.from({ length: 4 }, open));
  const end = await tabs[0]!.evaluate(() => (window as unknown as Page).END);
  const frames: Buffer[] = Array(Math.round(end * fps));
  let next = 0;
  await Promise.all(
    tabs.map(async (tab) => {
      for (let i = next++; i < frames.length; i = next++) {
        frames[i] = png(await tab.evaluate((t) => (window as unknown as Page).draw(t), i / fps));
      }
    })
  );
  if (video > 0) {
    frames.forEach((f, i) => writeFileSync(join(folder, `f${String(i).padStart(5, "0")}.png`), f));
    console.log(`Wrote ${frames.length} frames to ${folder}`);
  } else {
    writeFileSync(join(root, "images/demo-still.png"), png(await tabs[0]!.evaluate(() => (window as unknown as Page).draw((window as unknown as Page).STILL))));
    /* A moment that doesn't change is one frame that lasts longer. */
    const args = ["-loop", "0", "-mixed", "-q", "80", "-m", "6", "-kmax", "0"];
    let shown = 0;
    frames.forEach((f, i) => {
      if (i + 1 < frames.length && f.equals(frames[i + 1]!)) return;
      const file = join(folder, `f${String(i).padStart(5, "0")}.png`);
      writeFileSync(file, f);
      args.push("-d", String(((i + 1 - shown) * 1000) / fps), file);
      shown = i + 1;
    });
    execFileSync("img2webp", [...args, "-o", join(root, "images/demo.webp")], { stdio: ["ignore", "ignore", "inherit"] });
    console.log(`Wrote images/demo.webp: ${Math.round(statSync(join(root, "images/demo.webp")).size / 1024)} KB, ${end} s, and its still.`);
  }
} finally {
  await browser.close();
  if (video < 0) rmSync(folder, { recursive: true, force: true });
}
