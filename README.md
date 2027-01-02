<p align="center">
  <img src="images/icon.png" alt="The AlxPro logo: A, L and X in a broken ring" width="112" height="112">
</p>

<h1 align="center">AlxPro Theme</h1>

<p align="center">
  <b>Black, white, and four colors with one job each.</b><br>
  For VS Code, Cursor, eight terminals and the web.
</p>

<p align="center">
  <a href="https://marketplace.visualstudio.com/items?itemName=alxpro.alxpro-theme"><b>VS Code</b></a> ·
  <a href="https://open-vsx.org/extension/alxpro/alxpro-theme"><b>Cursor, Windsurf, VSCodium</b></a> ·
  <a href="#terminals"><b>Terminals</b></a> ·
  <a href="https://www.npmjs.com/package/alxpro-theme"><b>npm</b></a>
</p>

<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/al-xpro/alxpro-theme/main/images/demo-still.png">
    <img src="images/demo.webp" alt="React, Next.js, Vue and Svelte in AlxPro Dark, where each color lights up in turn. A glimmer then repaints the page in AlxPro Light and back, with TypeScript, CSS, JSON, a terminal, a diff, SQL, a file tree and Markdown." width="100%">
  </picture>
</p>

| Color | Its one job |
| --- | --- |
| **Purple** | The language's own words: `const`, `return`, `import` |
| **Blue** | What has a name: functions, types, tags, shell commands |
| **Teal** | Values: strings, numbers, `true` |
| **Amber** | Props, where they're passed and where they're received |

Everything else is black, white or gray. Red and green only mark errors and changes. Every
color that draws code is at least 4.5:1 (WCAG AA) on its background, checked in CI.

## Install

**VS Code, Cursor, Windsurf, VSCodium:** search **AlxPro Theme** in the Extensions view, then
pick **AlxPro Dark** or **AlxPro Light**. Prefer version 1's colors? They're in the same list,
as **Classic**.

**Your terminal:** run this in it. It finds out which one it is and never edits your config.

```bash
curl -fsSL https://raw.githubusercontent.com/al-xpro/alxpro-theme/main/install.sh | bash
```

**Your site:** Shiki themes, xterm.js colors and CSS variables, in
[the npm package](npm/README.md).

```bash
npm install alxpro-theme
```

## Terminals

Terminal.app, iTerm2, Ghostty, Warp, Windows Terminal, Alacritty, Kitty and WezTerm. VS Code's
own terminal needs nothing.

<details>
<summary><b>Install one by hand</b></summary>

Every file is in [`themes/`](themes/), and zipped on the
[Releases page](https://github.com/al-xpro/alxpro-theme/releases).

| Terminal | File | How |
| --- | --- | --- |
| Terminal.app | [`terminal-app/`](themes/terminal-app/) | Double-click the `.terminal` file, then **Settings → Profiles → Default**. |
| iTerm2 | [`iterm2/`](themes/iterm2/) | **Settings → Profiles → Colors → Color Presets → Import…**, then pick it from the same menu. |
| Ghostty | [`ghostty/`](themes/ghostty/) | Copy the files to `~/.config/ghostty/themes/`, then set `theme = light:AlxPro Light,dark:AlxPro Dark`. |
| Warp | [`warp/`](themes/warp/) | Copy the `.yaml` files to `~/.warp/themes/`, then **Settings → Appearance → Themes**. |
| Windows Terminal | [`windows-terminal/`](themes/windows-terminal/) | Add each JSON object to `"schemes"` in `settings.json`, then set a profile's `"colorScheme"`. |
| Alacritty | [`alacritty/`](themes/alacritty/) | Copy the file next to your config and add `import = ["alxpro-dark.toml"]` under `[general]`. |
| Kitty | [`kitty/`](themes/kitty/) | Copy the file to `~/.config/kitty/` and add `include alxpro-dark.conf` to `kitty.conf`. |
| WezTerm | [`wezterm/`](themes/wezterm/) | Copy the file to `~/.config/wezterm/colors/` and set `config.color_scheme = "AlxPro Dark"`. |

</details>

<details>
<summary><b>Color commands as you type</b>: blue command, plain arguments, teal strings</summary>

**zsh**, with [zsh-syntax-highlighting](https://github.com/zsh-users/zsh-syntax-highlighting),
after it's loaded in `~/.zshrc`:

```zsh
for style in command builtin alias function precommand hashed-command arg0; do
  ZSH_HIGHLIGHT_STYLES[$style]='fg=blue'
done
for style in default path globbing single-hyphen-option double-hyphen-option; do
  ZSH_HIGHLIGHT_STYLES[$style]='none'
done
for style in single-quoted-argument double-quoted-argument dollar-quoted-argument; do
  ZSH_HIGHLIGHT_STYLES[$style]='fg=cyan'
done
```

**fish**:

```fish
set -U fish_color_command blue
set -U fish_color_param normal
set -U fish_color_option normal
set -U fish_color_quote cyan
```

</details>

## Good to know

<details>
<summary><b>Settings worth copying</b>: follow the system, Geist Mono, the Agents window</summary>

```jsonc
// settings.json
"window.autoDetectColorScheme": true,
"workbench.preferredDarkColorTheme": "AlxPro Dark",
"workbench.preferredLightColorTheme": "AlxPro Light",

// A theme can't set a font. This one is drawn with Geist Mono in mind.
"editor.fontFamily": "'Geist Mono', ui-monospace, monospace",
"editor.fontSize": 14,
"editor.lineHeight": 1.7,

// VS Code's Agents window only runs extensions it knows are safe there.
"extensions.supportAgentsWindow": { "alxpro.alxpro-theme": true }
```

</details>

<details>
<summary><b>Extensions that change the colors</b>, in every theme</summary>

- **Tailwind CSS IntelliSense**: install it if you write Tailwind CSS v4. Without it, the CSS
  after `@theme`, `@layer` and `@custom-variant` loses its colors.
- **PostCSS Language Support**: don't use it. It reads CSS property names as HTML tags, so
  they're blue instead of plain.
- **YAML** by Red Hat and **GitHub Actions**: a workflow's `on:` is teal instead of blue.
  Nothing else changes.

</details>

<details>
<summary><b>Every color</b>, dark and light</summary>

| Role | Dark | Light |
| --- | --- | --- |
| Background | `#000000` | `#FFFFFF` |
| Text: variables, properties, parameters, shell arguments | `#EDEDED` | `#171717` |
| Punctuation and operators | `#A1A1A1` | `#666666` |
| Comments | `#8F8F8F` | `#707070` |
| Purple: keywords, `${…}`, escapes, CSS pseudo-classes | `#BF7AF0` | `#781FBB` |
| Blue: functions, types, tags, CSS selectors, commands, JSON and YAML keys, links | `#52A8FF` | `#0068D6` |
| Teal: strings, numbers, `true`, regular expressions, CSS units | `#0BC6B4` | `#08796E` |
| Amber: props | `#F2A20D` | `#A35200` |
| Additions | `#7FC08F` | `#35794A` |
| Deletions and errors | `#EB7A7E` | `#BF4448` |

</details>

## How it's made

One file, [`src/palette.ts`](src/palette.ts), generates every theme here. I write issues as
specs, agents open the pull requests, and I review and merge every change. To try a change,
see [`CONTRIBUTING.md`](CONTRIBUTING.md); for a wrong color,
[open an issue](https://github.com/al-xpro/alxpro-theme/issues/new/choose).

[MIT](LICENSE) © 2026 Alex Prostamo. Inspired by Vercel's [Geist](https://vercel.com/geist);
not affiliated with or endorsed by Vercel.
