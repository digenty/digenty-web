import { WebsiteConfig } from "../types";

// Fixed destination, never school-editable. Relative on purpose: a connected custom domain
// (unilag.com) serves the parent portal itself and identifies the school from the host.
export const PARENT_LOGIN_HREF = "/auth/parents/login";

export const FALLBACK_YEAR = 2025;

/** A deep, dark version of a colour, for rich backgrounds that still feel like the school's brand. */
export const shade = (color: string, percent = 28) => `color-mix(in srgb, ${color} ${percent}%, #0b0b10)`;

/** Makes any CSS colour (including color-mix results) partly transparent. `percent` is how opaque it stays. */
export const fade = (color: string, percent: number) => `color-mix(in srgb, ${color} ${percent}%, transparent)`;

/** A soft tint of a colour on white. Works for any CSS colour, including 3-digit hex. */
export const tint = (color: string, percent: number) => `color-mix(in srgb, ${color} ${percent}%, white)`;

type Rgb = [number, number, number];

/** Parses #rgb or #rrggbb. Returns null for anything else (named colours, rgb(), var()). */
const parseHex = (color: string): Rgb | null => {
  const hex = color.trim().replace(/^#/, "");
  const full = hex.length === 3 ? hex.replace(/./g, "$&$&") : hex;
  if (!/^[0-9a-f]{6}$/i.test(full)) return null;
  return [0, 2, 4].map(i => parseInt(full.slice(i, i + 2), 16)) as Rgb;
};

const toHex = ([r, g, b]: Rgb) =>
  `#${[r, g, b]
    .map(v =>
      Math.round(Math.min(255, Math.max(0, v)))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;

const luminance = ([r, g, b]: Rgb) => {
  const channel = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
};

const contrast = (a: Rgb, b: Rgb) => {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

/** Mixes two hex colours (`percent` of `color`). Returns `color` unchanged if either is not hex. */
export const mixHex = (color: string, other: string, percent: number) => {
  const a = parseHex(color);
  const b = parseHex(other);
  if (!a || !b) return color;
  const t = percent / 100;
  return toHex(a.map((v, i) => v * t + b[i] * (1 - t)) as Rgb);
};

/** Text colour (dark or light) that reads best on a background. For a non-hex background, returns `dark`. */
export const onColor = (background: string, dark = "#0b0b10", light = "#ffffff") => {
  const bg = parseHex(background);
  const d = parseHex(dark);
  const l = parseHex(light);
  if (!bg || !d || !l) return dark;
  return contrast(bg, d) >= contrast(bg, l) ? dark : light;
};

/**
 * Nudges a school's brand colour so text and buttons built from it stay readable (WCAG AA, 4.5:1).
 * "light-bg": darkens it until white text on it passes, and it passes as text on white.
 * "dark-bg": lightens it until it passes as text on a near-black background.
 * Colours that already pass, and anything that is not a hex colour, are returned unchanged.
 */
export const readableAccent = (color: string, surface: "light-bg" | "dark-bg" = "light-bg", min = surface === "light-bg" ? 5.3 : 4.6) => {
  const rgb = parseHex(color);
  if (!rgb) return color;
  const base: Rgb = surface === "light-bg" ? [255, 255, 255] : [11, 11, 16];
  const target: Rgb = surface === "light-bg" ? [0, 0, 0] : [255, 255, 255];
  if (contrast(rgb, base) >= min) return toHex(rgb);
  for (let step = 1; step <= 20; step++) {
    const next = rgb.map((v, i) => v + (target[i] - v) * (step / 20)) as Rgb;
    if (contrast(next, base) >= min) return toHex(next);
  }
  return toHex(target);
};

/** Team members worth showing: the section is on and the member has something filled in. */
export const teamMembers = (config: WebsiteConfig) =>
  config.team.visible ? config.team.members.filter(member => member.name || member.role || member.photoUrl) : [];

/** Testimonials worth showing: the section is on and the quote is written. */
export const testimonialItems = (config: WebsiteConfig) => (config.testimonials.visible ? config.testimonials.items.filter(item => item.quote) : []);

/** "Ada Obi" -> "AO", for people without a photo. */
export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0].toUpperCase())
    .join("") || "•";

/** Events worth showing: the section is on and the event has a title. */
export const eventItems = (config: WebsiteConfig) => (config.events.visible ? config.events.items.filter(item => item.title) : []);

/** Questions worth showing: the section is on and the question is written. */
export const faqItems = (config: WebsiteConfig) => (config.faq.visible ? config.faq.items.filter(item => item.question) : []);

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2025-09-18" -> { day: "18", month: "Sep", year: "2025", long: "18 Sep 2025" }. Anything unparseable comes back as raw text in `long`. */
export const eventDate = (value: string) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value.trim());
  const month = match ? MONTHS[Number(match[2]) - 1] : undefined;
  if (!match || !month) return { day: "", month: "", year: "", long: value.trim() };
  const day = String(Number(match[3]));
  return { day, month, year: match[1], long: `${day} ${month} ${match[1]}` };
};
