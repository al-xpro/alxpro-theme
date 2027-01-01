import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { createHighlighter } from "shiki";
import { shikiTheme } from "../src/formats/npm.ts";
import { dark, light } from "../src/palette.ts";
import { BRAND, LINE } from "./demo-icons.ts";

/*
 * The README's demo, `images/demo.webp`: alxpro.com's own code and terminal blocks,
 * at their metrics, in this theme. Each color's job lights up in turn, then a
 * glimmer repaints the page from dark to light and on to the next languages. Run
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


/* One scene is a tall block and two beside it. `icon` is the header's, as on the site:
   the language's, or the one the file deserves (Next.js for a page). */
type Block = {
  kind: "code" | "terminal" | "tree";
  name?: string;
  lang?: string;
  icon?: string;
  marked?: number[];
  added?: number[];
  removed?: number[];
  code: string;
};
const SCENES: { theme: "dark" | "light"; label: string; blocks: [Block, Block, Block] }[] = [
  {
    theme: "dark",
    label: "React, CSS, Terminal",
    blocks: [
      {
        kind: "code", name: "components/pricing-card.tsx", lang: "tsx", icon: "react",
        code: `import { useState } from "react";

type Props = { title: string; price: number };

export function PricingCard({ title, price }: Props) {
  const [annual, setAnnual] = useState(true);

  return (
    <article className="card">
      <h3>{title}</h3>
      <Price value={annual ? price * 12 : price} />
      <button onClick={() => setAnnual(!annual)}>
        {annual ? "Yearly" : "Monthly"}
      </button>
    </article>
  );
}`,
      },
      {
        kind: "code", name: "app/globals.css", lang: "css", icon: "css",
        code: `.card {
  display: grid;
  gap: 1.5rem;
  border: 1px solid var(--grid);
}

.card:hover {
  border-color: #52a8ff;
}`,
      },
      {
        kind: "terminal", name: "Terminal", lang: "bash",
        code: `pnpm create next-app my-site
cd my-site && pnpm dev
git commit -m "Four colors"
git push && vercel deploy --prod`,
      },
    ],
  },
  {
    theme: "light",
    label: "Next.js, JSON, TypeScript",
    blocks: [
      {
        kind: "code", name: "app/shop/page.tsx", lang: "tsx", icon: "next", marked: [13, 14, 15],
        code: `import { Suspense } from "react";
import { getProducts } from "@/lib/products";

export const metadata = { title: "Shop" };

async function Products() {
  const products = await getProducts({ limit: 12 });
  return products.map((p) => <Card key={p.id} {...p} />);
}

export default function Page() {
  return (
    <Suspense fallback={<Skeleton count={12} />}>
      <Products />
    </Suspense>
  );
}`,
      },
      {
        kind: "code", name: "package.json", lang: "json", icon: "json",
        code: `{
  "name": "my-site",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build"
  }
}`,
      },
      {
        kind: "code", name: "lib/price.ts", lang: "ts", icon: "typescript",
        code: `export const price = (cents: number) =>
  (cents / 100).toLocaleString("en", {
    style: "currency", currency: "USD",
  });`,
      },
    ],
  },
  {
    theme: "dark",
    label: "Vue, Svelte, Markdown",
    blocks: [
      {
        kind: "code", name: "components/Counter.vue", lang: "vue", icon: "vue",
        code: `<script setup lang="ts">
import { computed, ref } from "vue";

const props = defineProps<{ start: number }>();
const count = ref(props.start);
const double = computed(() => count.value * 2);
</script>

<template>
  <button :class="{ active: count > 0 }" @click="count++">
    {{ count }} and {{ double }}
  </button>
</template>

<style scoped>
.active { color: var(--blue); }
</style>`,
      },
      {
        kind: "code", name: "src/Counter.svelte", lang: "svelte", icon: "svelte",
        code: `<script lang="ts">
  let count = $state(0);
</script>

<button onclick={() => count++}>
  Clicked {count} times
</button>`,
      },
      {
        kind: "code", name: "README.md", lang: "md", icon: "markdown",
        code: `# My site

Built with **Next.js**, see
[the docs](https://nextjs.org).
- \`pnpm dev\` starts it`,
      },
    ],
  },
  {
    theme: "light",
    label: "TypeScript, SQL, file tree",
    blocks: [
      {
        kind: "code", name: "lib/checkout.ts", lang: "ts", icon: "typescript", removed: [8], added: [9, 10],
        code: `import Stripe from "stripe";
import { db } from "@/lib/db";

const stripe = new Stripe(process.env.STRIPE_KEY!);

// The price comes from the database, never from the browser.
export async function createIntent(cart: Cart) {
  const amount = cart.total;
  const items = await db.products.find(cart.ids);
  const amount = items.reduce((sum, i) => sum + i.price, 0);

  return stripe.paymentIntents.create({
    amount,
    currency: "eur",
    automatic_payment_methods: { enabled: true },
  });
}`,
      },
      {
        kind: "code", name: "db/best-sellers.sql", lang: "sql", icon: "database",
        code: `select name, sum(quantity) as sold
from order_items
where created_at > '2027-01-01'
group by name
order by sold desc;`,
      },
      {
        kind: "tree",
        code: `app
├── layout.tsx
├── page.tsx
└── shop
    └── page.tsx  # Suspense
components
└── pricing-card.tsx
lib
├── checkout.ts
└── price.ts`,
      },
    ],
  },
];

/* Each color's job, in the order the demo lights them. */
const JOBS = [
  ["keyword", "Purple", "the language's own words"],
  ["function", "Blue", "what has a name"],
  ["string", "Teal", "values"],
  ["attribute", "Amber", "props"],
] as const;

/* From the palette itself: `npm/dist` can be left over from another branch. */
const highlighter = await createHighlighter({
  themes: [shikiTheme(dark), shikiTheme(light)] as never[],
  langs: ["tsx", "ts", "css", "bash", "json", "vue", "svelte", "md", "sql"],
});
type Piece = { text: string; col: number; color: string; italic: boolean; bold: boolean };
const pieces = (b: Block, theme: "dark" | "light"): Piece[][] => {
  const p = theme === "dark" ? dark : light;
  if (b.kind === "tree") {
    return b.code.split("\n").map((line) => {
      const [name, note] = line.split("  # ");
      const out: Piece[] = [{ text: name!, col: 0, color: p.ui.strong, italic: false, bold: false }];
      if (note) out.push({ text: `  # ${note}`, col: [...name!].length, color: "#8F8F8F", italic: false, bold: false });
      return out;
    });
  }
  return highlighter.codeToTokens(b.code, { lang: b.lang as "tsx", theme: p.slug }).tokens.map((line) => {
    let col = 0;
    return line.map((t) => {
      const style = t.fontStyle ?? 0;
      const piece = { text: t.content, col, color: t.color!, italic: (style & 1) === 1, bold: (style & 2) === 2 };
      col += [...t.content].length;
      return piece;
    });
  });
};
const scenes = SCENES.map((s) => ({ ...s, blocks: s.blocks.map((b) => ({ ...b, lines: pieces(b, s.theme) })) }));

const video = process.argv.indexOf("--video");
const scene = {
  W, H, scenes, BRAND, LINE, square: video > 0,
  jobs: JOBS.map(([role, name, what]) => ({ color: dark.syntax[role], name, what })),
  /* The site's tokens around the code: page, block, hairline, ink, muted, and the lines it calls out. */
  looks: {
    dark: { page: "#000000", block: "#000000", bare: "#000000", border: "#1E1E1E", ink: "#FFFFFF", muted: "#A0A0A0", marked: ["#0F3057", "#52A8FF"], added: ["#071209", "#62C073"], removed: ["#4F2226", "#FF6166"] },
    light: { page: "#FAFAFA", block: "#FFFFFF", bare: "#FAFAFA", border: "#EAEAEA", ink: "#000000", muted: "#666666", marked: ["#E0EFFF", "#0068D6"], added: ["#ECF9EF", "#287A3A"], removed: ["#FEE4E4", "#CB2A2E"] },
  },
};

/* Runs in the page. `draw(t)` paints the moment `t`, in seconds. */
function setup(s: typeof scene) {
  const { W, H } = s;
  const sheet = () => {
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    /* Drawn on the CPU: the GPU's edges vary a little from one tab to another. */
    return [c, c.getContext("2d", { willReadFrequently: true })!] as const;
  };
  const clamp = (x: number) => Math.min(1, Math.max(0, x));
  const ease = (x: number) => ((x = clamp(x)) < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
  type Look = (typeof s.looks)["dark"];
  type Shown = (typeof s.scenes)[number];

  /* alxpro.com's block at its reading size, K times larger: 13px on 24px lines, a 49px
     header with a 16px icon, 16px at its sides; the terminal's lines are 20px. */
  const K = 1.6;
  const TOP = 26;
  const TALL = 795;
  const GAP = 20;
  const LEFT = { x: 26, w: 912 };
  const RIGHT = { x: LEFT.x + LEFT.w + GAP, w: W - 2 * LEFT.x - LEFT.w - GAP };
  const mono = (px: number, style = "") => `${style}${px * K}px "Geist Mono"`;

  const place = (shown: Shown) => {
    const [main, upper, lower] = shown.blocks;
    const natural = (49 + 40 + upper!.lines.length * 24 + 1) * K;
    return [
      { b: main!, ...LEFT, y: TOP, h: TALL },
      { b: upper!, ...RIGHT, y: TOP, h: natural },
      { b: lower!, ...RIGHT, y: TOP + natural + GAP, h: TALL - natural - GAP },
    ];
  };

  const icon = (g: CanvasRenderingContext2D, name: string, x: number, y: number, size: number, color: string) => {
    g.save();
    g.translate(x, y);
    g.scale(size / 24, size / 24);
    if (s.BRAND[name]) {
      g.fillStyle = color;
      for (const d of s.BRAND[name]!) g.fill(new Path2D(d));
    } else {
      g.strokeStyle = color;
      g.lineWidth = 2;
      g.lineCap = g.lineJoin = "round";
      for (const d of s.LINE[name] ?? []) g.stroke(new Path2D(d));
    }
    g.restore();
  };

  /* `only` lights one color and dims the rest; `flat` draws the code alone, in one color. */
  const paint = (shown: Shown, o: { only?: string; flat?: string } = {}) => {
    const look: Look = s.looks[shown.theme];
    const [c, g] = sheet();
    if (!o.flat) {
      g.fillStyle = look.page;
      g.fillRect(0, 0, W, H);
    }
    g.textBaseline = "alphabetic";
    for (const { b, x, y, w, h } of place(shown)) {
      const terminal = b.kind === "terminal";
      const head = b.kind === "tree" ? 0 : 49 * K;
      g.save();
      g.beginPath();
      g.roundRect(x, y, w, h, 10 * K);
      g.clip();
      if (!o.flat) {
        g.fillStyle = terminal ? look.bare : look.block;
        g.fillRect(x, y, w, h);
        if (head) {
          g.fillStyle = look.block;
          g.fillRect(x, y, w, head);
          g.fillStyle = look.border;
          g.fillRect(x, y + head - K, w, K);
          const mid = y + (head - K) / 2;
          icon(g, terminal ? "terminal" : b.icon!, x + 17 * K, mid - 8 * K, 16 * K, look.ink);
          g.font = mono(12);
          g.fillStyle = look.ink;
          g.fillText(b.name!, x + (17 + 16 + (terminal ? 12 : 8)) * K, mid + 4.2 * K);
          icon(g, "copy", x + w - (17 + 8 + 16) * K, mid - 8 * K, 16 * K, look.muted);
        }
      }
      const lead = (terminal ? 20 : 24) * K;
      const pad = (b.kind === "code" ? 20 : 16) * K;
      g.font = mono(13);
      const cell = g.measureText("m").width;
      const digits = String(b.lines.length).length;
      const numbers = b.kind === "code" ? 2 * K + 16 * K + digits * cell : 0;
      const from = b.kind === "code" ? x + K + numbers + (12 + 8) * K : x + 17 * K;
      b.lines.forEach((line, row) => {
        const top = y + head + pad + row * lead;
        const base = top + lead / 2 + 4.6 * K;
        const n = row + 1;
        const tint = b.marked?.includes(n) ? look.marked : b.added?.includes(n) ? look.added : b.removed?.includes(n) ? look.removed : null;
        if (tint && !o.flat) {
          g.fillStyle = tint[0]!;
          g.fillRect(x, top, w, lead);
          g.fillStyle = tint[1]!;
          g.fillRect(x + K, top, 2 * K, lead);
        }
        if (numbers && !o.flat) {
          g.font = mono(13);
          g.fillStyle = look.muted;
          g.globalAlpha = o.only ? 0.35 : 1;
          g.textAlign = "right";
          g.fillText(String(n), x + K + numbers, base);
          g.textAlign = "left";
        }
        for (const t of line) {
          g.font = mono(13, (t.italic ? "italic " : "") + (t.bold ? "700 " : ""));
          g.globalAlpha = o.only && t.color.toUpperCase() !== o.only.toUpperCase() ? 0.2 : 1;
          g.fillStyle = o.flat ?? t.color;
          g.fillText(t.text, from + t.col * cell, base);
        }
        g.globalAlpha = 1;
      });
      g.restore();
      if (!o.flat) {
        g.beginPath();
        g.roundRect(x + K / 2, y + K / 2, w - K, h - K, 9.5 * K);
        g.lineWidth = K;
        g.strokeStyle = look.border;
        g.stroke();
      }
    }
    return c;
  };

  const FULL = s.scenes.map((x) => paint(x));
  const FLASH = s.scenes.map((x) => paint(x, { flat: x.theme === "dark" ? "#FFFFFF" : "#000000" }));
  const LIT = s.jobs.map((j) => paint(s.scenes[0]!, { only: j.color }));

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
    g.font = '600 27px "Geist"';
    const w1 = g.measureText(strong).width;
    g.font = '400 27px "Geist"';
    const gap = rest ? 14 : 0;
    const w2 = rest ? g.measureText(rest).width : 0;
    const lead = dot ? 34 : 0;
    let x = (W - lead - w1 - gap - w2) / 2;
    if (dot) {
      g.fillStyle = dot;
      g.beginPath();
      g.arc(x + 9, 857, 8, 0, 7);
      g.fill();
    }
    x += lead;
    g.font = '600 27px "Geist"';
    g.fillStyle = look.ink;
    g.fillText(strong, x, 866);
    g.font = '400 27px "Geist"';
    g.fillStyle = look.muted;
    g.fillText(rest, x + w1 + gap, 866);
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
  const JOB = { from: 1.3, each: 1.25, fade: 0.24 };
  const SWEEP = 1.7;
  const turns = [6.9, 11.1, 15.3, 19.5];
  const END = turns[3]! + SWEEP + 0.3;
  const name = (i: number) => (s.scenes[i]!.theme === "dark" ? "AlxPro Dark" : "AlxPro Light");
  const say = (i: number, a: number) => caption(name(i), s.scenes[i]!.label, s.looks[s.scenes[i]!.theme], null, a);
  const draw = (t: number) => {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.clearRect(0, 0, W, H);
    const turn = turns.findLastIndex((at) => t >= at);
    if (turn < 0) {
      g.drawImage(FULL[0]!, 0, 0);
      let rest = 1;
      s.jobs.forEach((j, i) => {
        const from = JOB.from + i * JOB.each;
        const a = Math.min(clamp((t - from) / JOB.fade), 1 - clamp((t - from - JOB.each) / JOB.fade));
        if (a <= 0) return;
        /* Each look covers the one before it, so two that cross never let the full theme flash through. */
        g.globalAlpha = i > 0 && t - from < JOB.fade ? clamp((t - from) / JOB.fade) : a;
        g.drawImage(LIT[i]!, 0, 0);
        g.globalAlpha = 1;
        caption(j.name, j.what, s.looks.dark, j.color, a);
        rest = Math.min(rest, 1 - a);
      });
      const between = t > JOB.from + JOB.fade && t < JOB.from + JOB.each * s.jobs.length;
      say(0, between ? 0 : rest);
    } else {
      const next = (turn + 1) % s.scenes.length;
      const p = clamp((t - turns[turn]!) / SWEEP);
      if (p < 1) sweep(FULL[turn]!, FULL[next]!, p, FLASH[turn]!, s.scenes[turn]!.theme === "light");
      else g.drawImage(FULL[next]!, 0, 0);
      const half = clamp((p - 0.42) / 0.16);
      say(turn, 1 - half);
      say(next, half);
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
  Object.assign(window, { draw, END, STILL: turns[0]! + SWEEP * 0.5 });
}

const fps = video > 0 ? 60 : 25;
const folder = video > 0 ? process.argv[video + 1]! : mkdtempSync(join(tmpdir(), "alxpro-demo-"));
mkdirSync(folder, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" }).catch(() => chromium.launch());
type Page = typeof globalThis & { draw(t: number): string; END: number; STILL: number };
const open = async () => {
  const tab = await browser.newPage();
  await tab.setContent(`<!doctype html><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400;600&family=Geist+Mono:ital,wght@0,400;0,700;1,400&display=block"><style>body{margin:0}</style>`, { waitUntil: "load" });
  /* A canvas doesn't wait for a font, and says nothing when it draws with another. */
  const found = await tab.evaluate(async () => (await Promise.all(['400 20px "Geist Mono"', 'italic 400 20px "Geist Mono"', '700 20px "Geist Mono"', '600 27px "Geist"', '400 27px "Geist"'].map((f) => document.fonts.load(f)))).every((f) => f.length > 0));
  if (!found) throw new Error("Geist didn't load: is there a connection?");
  await tab.evaluate(setup, scene);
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
