/*
 * The only place colors are written.
 *
 * Every file in `themes/` is generated from the two palettes below by
 * `npm run build`: the VS Code themes and every terminal's. Change a color
 * here and every editor, terminal and language follows; never edit `themes/`
 * by hand, CI rejects a generated file that doesn't match this one.
 *
 * AlxPro Dark and AlxPro Light are black and white with the four colors of
 * alxpro.com's services, and each has one job in code: purple for the language's
 * own words, blue for what has a name you call or build with, teal for values,
 * amber for props. Everything else is black, white or gray. A soft red and green
 * mark errors and changes, never code. The Classic pair is the theme as it was
 * in 1.x.
 *
 * Backgrounds are pure black and pure white, and every color that draws text
 * keeps at least 4.5:1 against them.
 */

export type Hex = `#${string}`;

/** One color per role. Which scopes play each role is decided in `formats/vscode.ts`. */
export type Syntax = {
  /** Plain text and identifiers nothing else claims. */
  foreground: Hex;
  /** Comments and doc comments. */
  comment: Hex;
  /** Brackets, commas, dots, semicolons, a tag's `<` and `>`, JSX's `{}`. */
  punctuation: Hex;
  /** `const`, `if`, `return`, `import`, `async`, operators spelled as words. */
  keyword: Hex;
  /** `=`, `=>`, `+`, `&&`, `?.`, a shell's `|` and `>`. */
  operator: Hex;
  /** Strings, template strings, quoted attribute values. */
  string: Hex;
  /** Escapes (`\n`) and a template's `${` and `}`. */
  escape: Hex;
  /** Regular expressions. */
  regex: Hex;
  /** Numbers, `true`, `false`, `null`, enum members. */
  constant: Hex;
  /** `const` names where they're declared, and the object in `event.preventDefault()`. */
  binding: Hex;
  /** Function and method names, at definition and call. */
  function: Hex;
  /** Types, interfaces, classes, constructors in `new X()`, and components in JSX. */
  type: Hex;
  /** Properties: object keys, `.checked` in `e.target.checked`, interface members. */
  property: Hex;
  /** Props, and only props: attributes in markup (`className=`, `href=`, Vue's `:class`) and the props a component receives (`{ title, href }`). */
  attribute: Hex;
  /** Keys in data files: JSON and YAML. */
  key: Hex;
  /** CSS property names, custom properties and the bare words in a value. */
  styleProperty: Hex;
  /** CSS units: `ms`, `px`, `%`. */
  unit: Hex;
  /** Function parameters. */
  parameter: Hex;
  /** HTML and JSX tag names, components, CSS element selectors. */
  tag: Hex;
  /** CSS class and id selectors (`.card`, `#main`). */
  selector: Hex;
  /** CSS pseudo-classes and pseudo-elements (`:hover`, `::after`). */
  pseudo: Hex;
  /** Shell commands: `pnpm`, `git`, `cd`, `sudo`. */
  command: Hex;
  /** Everything a shell command is given: subcommands, flags, paths, words. */
  argument: Hex;
  /** Diff insertions. */
  inserted: Hex;
  /** Diff deletions, invalid code. */
  deleted: Hex;
  /** Markdown headings. */
  heading: Hex;
  /** Markdown's inline marks: `**`, `_`, `~~`, backticks, a link's brackets. */
  markup: Hex;
  /** Links and URLs. */
  link: Hex;
};

export type Terminal = {
  background: Hex;
  foreground: Hex;
  cursor: Hex;
  /** May carry alpha; formats without alpha get it blended onto the background. */
  selection: Hex;
  /** The 16 ANSI colors: black, red, green, yellow, blue, magenta, cyan, white, then the brights. */
  ansi: readonly [Hex, Hex, Hex, Hex, Hex, Hex, Hex, Hex, Hex, Hex, Hex, Hex, Hex, Hex, Hex, Hex];
};

/** The editor's chrome, as a handful of roles that `formats/vscode.ts` spreads over VS Code's keys. */
export type Ui = {
  background: Hex;
  /** Raised surfaces: menus, inputs, hovers, suggestions. */
  surface: Hex;
  /** Code blocks in Markdown and chat. */
  block: Hex;
  /** Inputs, and what VS Code draws with them, such as your own messages in a chat. */
  field: Hex;
  /** Inline code in chat, hovers and the Markdown preview. */
  code: Hex;
  /** The title bar, the header of modal editors such as Settings and Profiles, and on the web a code or terminal block's header. */
  header: Hex;
  hover: Hex;
  /** A selected row. */
  active: Hex;
  border: Hex;
  /** Inputs, and anything that has to read as an edge. */
  borderStrong: Hex;
  text: Hex;
  strong: Hex;
  muted: Hex;
  subtle: Hex;
  faint: Hex;
  accent: Hex;
  onAccent: Hex;
  button: Hex;
  onButton: Hex;
  buttonHover: Hex;
  secondary: Hex;
  secondaryHover: Hex;
  /** The line of the block the cursor is in, from its opening brace to its closing one. Left out in Classic, which keeps 1.x's gray. */
  guide?: Hex;
  lineHighlight: Hex;
  selection: Hex;
  findMatch: Hex;
  /** The edge of the match the cursor is on. */
  findBorder: Hex;
  findMatchOther: Hex;
  added: Hex;
  modified: Hex;
  deleted: Hex;
  renamed: Hex;
  conflict: Hex;
  error: Hex;
  warning: Hex;
  info: Hex;
  shadow: Hex;
};

export type Palette = {
  name: string;
  /** File-name form of the name: `alxpro-dark`. */
  slug: string;
  type: "dark" | "light";
  syntax: Syntax;
  terminal: Terminal;
  ui: Ui;
};

export const dark: Palette = {
  name: "AlxPro Dark",
  slug: "alxpro-dark",
  type: "dark",
  syntax: {
    foreground: "#EDEDED",
    comment: "#8F8F8F",
    punctuation: "#A1A1A1",
    keyword: "#BF7AF0",
    operator: "#A1A1A1",
    string: "#0BC6B4",
    escape: "#BF7AF0",
    regex: "#0BC6B4",
    constant: "#0BC6B4",
    binding: "#EDEDED",
    function: "#52A8FF",
    type: "#52A8FF",
    property: "#EDEDED",
    attribute: "#F2A20D",
    key: "#52A8FF",
    styleProperty: "#EDEDED",
    unit: "#0BC6B4",
    parameter: "#EDEDED",
    tag: "#52A8FF",
    selector: "#52A8FF",
    pseudo: "#BF7AF0",
    command: "#52A8FF",
    argument: "#EDEDED",
    inserted: "#7FC08F",
    deleted: "#EB7A7E",
    heading: "#FFFFFF",
    markup: "#A1A1A1",
    link: "#52A8FF",
  },
  terminal: {
    background: "#000000",
    foreground: "#EDEDED",
    cursor: "#FFFFFF",
    selection: "#FFFFFF33",
    ansi: [
      "#1F1F1F", "#EB7A7E", "#7FC08F", "#F2A20D", "#52A8FF", "#BF7AF0", "#0BC6B4", "#D4D4D4",
      "#8F8F8F", "#F2A0A2", "#A3D5B0", "#FFC53D", "#8CC8FF", "#D6A6F7", "#4EDBCB", "#FFFFFF",
    ],
  },
  ui: {
    background: "#000000",
    surface: "#0A0A0A",
    block: "#0A0A0A",
    field: "#0A0A0A",
    code: "#2A2A2A",
    header: "#000000",
    hover: "#111111",
    active: "#1F1F1F",
    border: "#1F1F1F",
    borderStrong: "#333333",
    text: "#EDEDED",
    strong: "#FFFFFF",
    muted: "#A1A1A1",
    subtle: "#8F8F8F",
    faint: "#666666",
    accent: "#52A8FF",
    onAccent: "#000000",
    button: "#FFFFFF",
    onButton: "#000000",
    buttonHover: "#FFFFFFCC",
    secondary: "#1F1F1F",
    secondaryHover: "#2E2E2E",
    guide: "#52A8FF",
    lineHighlight: "#1A1A1A",
    selection: "#FFFFFF2E",
    findMatch: "#F2A20D66",
    findBorder: "#F2A20D",
    findMatchOther: "#F2A20D33",
    added: "#7FC08F",
    modified: "#F2A20D",
    deleted: "#EB7A7E",
    renamed: "#0BC6B4",
    conflict: "#BF7AF0",
    error: "#EB7A7E",
    warning: "#F2A20D",
    info: "#52A8FF",
    shadow: "#00000099",
  },
};

export const light: Palette = {
  name: "AlxPro Light",
  slug: "alxpro-light",
  type: "light",
  syntax: {
    foreground: "#171717",
    comment: "#707070",
    punctuation: "#666666",
    keyword: "#781FBB",
    operator: "#666666",
    string: "#08796E",
    escape: "#781FBB",
    regex: "#08796E",
    constant: "#08796E",
    binding: "#171717",
    function: "#0068D6",
    type: "#0068D6",
    property: "#171717",
    attribute: "#A35200",
    key: "#0068D6",
    styleProperty: "#171717",
    unit: "#08796E",
    parameter: "#171717",
    tag: "#0068D6",
    selector: "#0068D6",
    pseudo: "#781FBB",
    command: "#0068D6",
    argument: "#171717",
    inserted: "#35794A",
    deleted: "#BF4448",
    heading: "#000000",
    markup: "#666666",
    link: "#0068D6",
  },
  terminal: {
    background: "#FFFFFF",
    foreground: "#171717",
    cursor: "#000000",
    selection: "#00000026",
    ansi: [
      "#171717", "#BF4448", "#35794A", "#A35200", "#0068D6", "#781FBB", "#08796E", "#A1A1A1",
      "#666666", "#C8464B", "#3C8152", "#B45E00", "#1072E2", "#9D4DDB", "#0C8378", "#D4D4D4",
    ],
  },
  ui: {
    background: "#FFFFFF",
    surface: "#FFFFFF",
    block: "#FAFAFA",
    field: "#FAFAFA",
    code: "#E8E8E8",
    header: "#FFFFFF",
    hover: "#F5F5F5",
    active: "#EBEBEB",
    border: "#EAEAEA",
    borderStrong: "#D4D4D4",
    text: "#171717",
    strong: "#000000",
    muted: "#666666",
    subtle: "#8F8F8F",
    faint: "#A1A1A1",
    accent: "#0068D6",
    onAccent: "#FFFFFF",
    button: "#000000",
    onButton: "#FFFFFF",
    buttonHover: "#000000CC",
    secondary: "#EBEBEB",
    secondaryHover: "#E0E0E0",
    guide: "#0068D6",
    lineHighlight: "#F5F5F5",
    selection: "#00000021",
    findMatch: "#A3520040",
    findBorder: "#A35200",
    findMatchOther: "#A352001F",
    added: "#35794A",
    modified: "#A35200",
    deleted: "#BF4448",
    renamed: "#08796E",
    conflict: "#781FBB",
    error: "#BF4448",
    warning: "#A35200",
    info: "#0068D6",
    shadow: "#00000026",
  },
};

export const classicDark: Palette = {
  name: "AlxPro Dark Classic",
  slug: "alxpro-dark-classic",
  type: "dark",
  syntax: {
    foreground: "#FFFFFF",
    comment: "#A0A0A0",
    punctuation: "#FFFFFF",
    keyword: "#F6608F",
    operator: "#F6608F",
    string: "#62C073",
    escape: "#F6608F",
    regex: "#62C073",
    constant: "#52A8FF",
    binding: "#52A8FF",
    function: "#BF7AF0",
    type: "#52A8FF",
    property: "#BF7AF0",
    attribute: "#F2A20D",
    key: "#F6608F",
    styleProperty: "#52A8FF",
    unit: "#F6608F",
    parameter: "#FFFFFF",
    tag: "#62C073",
    selector: "#BF7AF0",
    pseudo: "#BF7AF0",
    command: "#BF7AF0",
    argument: "#62C073",
    inserted: "#62C073",
    deleted: "#FF6166",
    heading: "#FFFFFF",
    markup: "#62C073",
    link: "#52A8FF",
  },
  terminal: {
    background: "#000000",
    foreground: "#EDEDED",
    cursor: "#FFFFFF",
    selection: "#52A8FF4D",
    ansi: [
      "#1F1F1F", "#FF6166", "#62C073", "#F2A20D", "#52A8FF", "#BF7AF0", "#0BC6B4", "#D4D4D4",
      "#8F8F8F", "#FF8A8E", "#8BD99A", "#FFC53D", "#8CC8FF", "#D6A6F7", "#4EDBCB", "#FFFFFF",
    ],
  },
  ui: {
    background: "#000000",
    surface: "#0A0A0A",
    block: "#0A0A0A",
    field: "#0A0A0A",
    code: "#2A2A2A",
    header: "#000000",
    hover: "#111111",
    active: "#1F1F1F",
    border: "#1F1F1F",
    borderStrong: "#333333",
    text: "#EDEDED",
    strong: "#FFFFFF",
    muted: "#A1A1A1",
    subtle: "#8F8F8F",
    faint: "#666666",
    accent: "#52A8FF",
    onAccent: "#000000",
    button: "#FFFFFF",
    onButton: "#000000",
    buttonHover: "#FFFFFFCC",
    secondary: "#1F1F1F",
    secondaryHover: "#2E2E2E",
    lineHighlight: "#1A1A1A",
    selection: "#52A8FF33",
    findMatch: "#F2A20D66",
    findBorder: "#F2A20D",
    findMatchOther: "#F2A20D33",
    added: "#62C073",
    modified: "#F2A20D",
    deleted: "#FF6166",
    renamed: "#0BC6B4",
    conflict: "#BF7AF0",
    error: "#FF6166",
    warning: "#F2A20D",
    info: "#52A8FF",
    shadow: "#00000099",
  },
};

export const classicLight: Palette = {
  name: "AlxPro Light Classic",
  slug: "alxpro-light-classic",
  type: "light",
  syntax: {
    foreground: "#000000",
    comment: "#666666",
    punctuation: "#000000",
    keyword: "#BD2864",
    operator: "#BD2864",
    string: "#287A3A",
    escape: "#BD2864",
    regex: "#287A3A",
    constant: "#0068D6",
    binding: "#0068D6",
    function: "#781FBB",
    type: "#0068D6",
    property: "#781FBB",
    attribute: "#A35200",
    key: "#BD2864",
    styleProperty: "#0068D6",
    unit: "#BD2864",
    parameter: "#000000",
    tag: "#287A3A",
    selector: "#781FBB",
    pseudo: "#781FBB",
    command: "#781FBB",
    argument: "#287A3A",
    inserted: "#287A3A",
    deleted: "#CB2A2E",
    heading: "#000000",
    markup: "#287A3A",
    link: "#0068D6",
  },
  terminal: {
    background: "#FFFFFF",
    foreground: "#171717",
    cursor: "#000000",
    selection: "#0068D626",
    /* The brights are darker than Geist's so text printed in them keeps 4.5:1
       on white; white and bright white sit near the background by convention. */
    ansi: [
      "#171717", "#CB2A2E", "#287A3A", "#A35200", "#0068D6", "#781FBB", "#08796E", "#A1A1A1",
      "#666666", "#E1292F", "#358443", "#B45E00", "#1072E2", "#9D4DDB", "#0C8378", "#D4D4D4",
    ],
  },
  ui: {
    background: "#FFFFFF",
    surface: "#FFFFFF",
    block: "#FAFAFA",
    field: "#FAFAFA",
    code: "#E8E8E8",
    header: "#FFFFFF",
    hover: "#F5F5F5",
    active: "#EBEBEB",
    border: "#EAEAEA",
    borderStrong: "#D4D4D4",
    text: "#171717",
    strong: "#000000",
    muted: "#666666",
    subtle: "#8F8F8F",
    faint: "#A1A1A1",
    accent: "#0068D6",
    onAccent: "#FFFFFF",
    button: "#000000",
    onButton: "#FFFFFF",
    buttonHover: "#000000CC",
    secondary: "#EBEBEB",
    secondaryHover: "#E0E0E0",
    lineHighlight: "#F5F5F5",
    selection: "#0068D622",
    findMatch: "#A3520040",
    findBorder: "#A35200",
    findMatchOther: "#A352001F",
    added: "#287A3A",
    modified: "#A35200",
    deleted: "#CB2A2E",
    renamed: "#08796E",
    conflict: "#781FBB",
    error: "#CB2A2E",
    warning: "#A35200",
    info: "#0068D6",
    shadow: "#00000026",
  },
};

export const palettes = [dark, light, classicDark, classicLight] as const;
