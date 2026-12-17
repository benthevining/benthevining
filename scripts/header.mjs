// Writes the README's header, assets/header-light.svg and assets/header-dark.svg: my name and a
// line about me, set in my site's fonts, over the first four harmonics of a tone, the strip that
// runs down the site's right-hand margin turned to run across. Each harmonic drifts at its own
// speed, the odd ones the other way, so their phases shift against each other; they fade in one
// at a time, the fundamental first, as on the site's home page. A visitor who asks for less
// motion gets them still.
//
// GitHub shows the SVG as an image, which can't load a web font, so the text is drawn as paths
// from the site's own font files. Run from this repository, with my site checked out beside it
// and its packages installed:
//
//     node scripts/header.mjs ../site
//
// The colors are the site's (its src/lib/palette.ts and src/styles/global.css).

import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";

const site = resolve(process.argv[2] ?? "../site");
const fontkit = createRequire(join(site, "package.json"))("fontkit");
const fonts = join(site, "node_modules", "@fontsource-variable");

const NAME = "Ben Vining";
const LINE = "Independent audio software developer in Chicago.";

const SCHEMES = {
    light: { paper: "#f9f7f2", ink: "#1e1d1b", muted: "#5c5852", accent: "#6a2f6c" },
    dark: { paper: "#161514", ink: "#e8e5df", muted: "#a49f96", accent: "#d9a5d6" },
};

const WIDTH = 1200;
const HEIGHT = 300;
const LEFT = 48;

// the site's margin strip, scaled up a quarter: one period of the fundamental, each harmonic's
// swing, and how far each hue is turned from the accent's
const PERIOD = 480;
const HARMONICS = [1, 2, 3, 4];
const AMPLITUDE = [30, 22.5, 17.5, 13.75];
const HUE = [-24, -8, 8, 24];
const MIDDLE = 238;
// seconds a harmonic takes to drift one of its own periods; the odd ones drift left
const DRIFT = [48, 30, 24, 15];

/**
 * Text as one path's `d`, in the SVG's units, with its baseline at `y`.
 */
function textPath(file, weight, text, size, x, y, tracking = 0) {
    const font = fontkit.openSync(join(fonts, file)).getVariation({ wght: weight });
    const scale = size / font.unitsPerEm;
    const run = font.layout(text);
    let pen = 0;
    const parts = [];

    run.glyphs.forEach((glyph, i) => {
        const position = run.positions[i];
        const path = glyph.path
            .scale(scale, -scale)
            .translate(x + (pen + position.xOffset) * scale, y - position.yOffset * scale);
        parts.push(path.toSVG());
        pen += position.xAdvance + tracking * font.unitsPerEm;
    });

    return parts.join("").replace(/(\d\.\d{2})\d+/gu, "$1");
}

/** sRGB hex to OKLCH, and back, for the site's `oklch(from var(--accent) ...)`. */
function toOklch(hex) {
    const [r, g, b] = [1, 3, 5].map((i) => {
        const c = parseInt(hex.slice(i, i + 2), 16) / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
    const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
    const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
    return { L, C: Math.hypot(A, B), H: Math.atan2(B, A) };
}

function fromOklch({ L, C, H }) {
    const A = C * Math.cos(H);
    const B = C * Math.sin(H);
    const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
    const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
    const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
    const rgb = [
        4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
        -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
        -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
    ];
    return `#${rgb
        .map((c) => {
            const v = Math.min(1, Math.max(0, c));
            const e = v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
            return Math.round(e * 255)
                .toString(16)
                .padStart(2, "0");
        })
        .join("")}`;
}

/** The accent turned `degrees` round, its chroma up a fifth, as the margin's harmonics are. */
function shade(accent, degrees) {
    const { L, C, H } = toOklch(accent);
    return fromOklch({ L, C: C * 1.2, H: H + (degrees * Math.PI) / 180 });
}

/**
 * A sine of the given period across the header, from one period left of it to one past its
 * right edge, as cubic Béziers: 16 to a period, each control point on the tangent.
 */
function sinePath(period, amplitude) {
    const steps = 16;
    const dx = period / steps;
    const y = (x) => MIDDLE - amplitude * Math.sin((2 * Math.PI * x) / period);
    const slope = (x) => ((-amplitude * 2 * Math.PI) / period) * Math.cos((2 * Math.PI * x) / period);
    const f = (v) => v.toFixed(2).replace(/\.?0+$/u, "");
    let d = `M${f(-period)} ${f(y(-period))}`;

    for (let x = -period; x < WIDTH + period; x += dx) {
        const next = x + dx;
        d +=
            `C${f(x + dx / 3)} ${f(y(x) + (slope(x) * dx) / 3)} ` +
            `${f(next - dx / 3)} ${f(y(next) - (slope(next) * dx) / 3)} ${f(next)} ${f(y(next))}`;
    }

    return d;
}

const name = textPath(
    "schibsted-grotesk/files/schibsted-grotesk-latin-wght-normal.woff2",
    650,
    NAME,
    76,
    LEFT - 4,
    118,
    -0.025,
);
const line = textPath(
    "literata/files/literata-latin-wght-normal.woff2",
    400,
    LINE,
    27,
    LEFT,
    166,
);
const waves = HARMONICS.map((n, i) => sinePath(PERIOD / n, AMPLITUDE[i]));

mkdirSync(new URL("../assets/", import.meta.url), { recursive: true });

for (const [scheme, colors] of Object.entries(SCHEMES)) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}" role="img" aria-labelledby="title">
<title id="title">${NAME}: ${LINE}</title>
<!-- written by scripts/header.mjs; edit that, not this -->
<style>
.wave { fill: none; stroke-width: 1.75; stroke-linecap: round; opacity: 0.75; }
${HARMONICS.map(
    (n, i) =>
        `#h${n} .wave { stroke: ${shade(colors.accent, HUE[i])}; animation: drift-${n} ${DRIFT[i]}s linear infinite; }\n` +
        `@keyframes drift-${n} { to { transform: translateX(${i % 2 === 0 ? "-" : ""}${PERIOD / n}px); } }`,
).join("\n")}
.harmonic { animation: enter 0.6s ease-out both; }
${HARMONICS.map((n, i) => `#h${n} { animation-delay: ${(0.3 * i).toFixed(1)}s; }`).join("\n")}
@keyframes enter { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .wave, .harmonic { animation: none; } }
</style>
<defs>
<linearGradient id="fade"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.2" stop-color="#fff"/><stop offset="0.8" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<mask id="ends" maskUnits="userSpaceOnUse" x="0" y="0" width="${WIDTH}" height="${HEIGHT}"><rect width="${WIDTH}" height="${HEIGHT}" fill="url(#fade)"/></mask>
</defs>
<rect width="${WIDTH}" height="${HEIGHT}" rx="12" fill="${colors.paper}"/>
<path fill="${colors.ink}" d="${name}"/>
<path fill="${colors.muted}" d="${line}"/>
<g mask="url(#ends)">
${HARMONICS.map((n, i) => `<g class="harmonic" id="h${n}"><path class="wave" d="${waves[i]}"/></g>`).join("\n")}
</g>
</svg>
`;
    writeFileSync(new URL(`../assets/header-${scheme}.svg`, import.meta.url), svg);
    console.log(scheme, svg.length, "bytes");
}
