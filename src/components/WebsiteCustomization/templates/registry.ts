import { AuroraTemplate } from "./AuroraTemplate";
import { OrchardTemplate } from "./OrchardTemplate";
import { SlateTemplate } from "./SlateTemplate";
import { NovaTemplate } from "./NovaTemplate";
import { ParchmentTemplate } from "./ParchmentTemplate";
import { HarborTemplate } from "./HarborTemplate";
import { PixelTemplate } from "./PixelTemplate";
import { SavannaTemplate } from "./SavannaTemplate";
import { CrayonTemplate } from "./CrayonTemplate";
import { VertexTemplate } from "./VertexTemplate";
import { MeadowTemplate } from "./MeadowTemplate";
import { LumenTemplate } from "./LumenTemplate";
import { AtlasTemplate } from "./AtlasTemplate";
import { CampusTemplate } from "./CampusTemplate";
import { BloomTemplate } from "./BloomTemplate";
import { SummitTemplate } from "./SummitTemplate";
import { MosaicTemplate } from "./MosaicTemplate";
import { SereneTemplate } from "./SereneTemplate";
import { RoyalTemplate } from "./RoyalTemplate";
import { EmberTemplate } from "./EmberTemplate";
import { ClassicTemplate } from "./ClassicTemplate";
import { HeritageTemplate } from "./HeritageTemplate";
import { HorizonTemplate } from "./HorizonTemplate";
import { SunnyTemplate } from "./SunnyTemplate";
import { DEFAULT_TEMPLATE_ID, TemplateMeta } from "./types";

/**
 * While this is false every template can be used and published for free, even ones marked "premium",
 * so the whole flow can be tested. Turn it on (NEXT_PUBLIC_PAID_TEMPLATES_ENABLED=true) only once the
 * backend enforces ownership on save and publish.
 */
export const PAID_TEMPLATES_ENABLED = process.env.NEXT_PUBLIC_PAID_TEMPLATES_ENABLED === "true";

export const TEMPLATES: TemplateMeta[] = [
  {
    id: DEFAULT_TEMPLATE_ID,
    name: "Classic",
    description: "Clean and familiar. A simple navbar, big hero and clear sections.",
    category: "All schools",
    tier: "free",
    Component: ClassicTemplate,
  },
  {
    id: "sunny",
    name: "Sunny",
    description: "Bright, rounded and playful, with waves, stickers and snapshot-style photos.",
    category: "Nursery & primary",
    // Marked premium so the badge and lock flow can be tested. Free while PAID_TEMPLATES_ENABLED is off. No price set yet.
    tier: "premium",
    Component: SunnyTemplate,
  },
  {
    id: "heritage",
    name: "Heritage",
    description: "Elegant and editorial, with serif headings, deep tones and gold details.",
    category: "Secondary & international",
    tier: "premium",
    Component: HeritageTemplate,
  },
  {
    id: "horizon",
    name: "Horizon",
    description: "Modern and minimal, with bold type, soft tinted cards and a bento photo grid.",
    category: "Secondary & colleges",
    tier: "premium",
    Component: HorizonTemplate,
  },
  {
    id: "meadow",
    name: "Meadow",
    description: "Organic, calm and natural, with blob-shaped photos, leaves and warm cream tones.",
    category: "Nursery & early years",
    tier: "premium",
    Component: MeadowTemplate,
  },
  {
    id: "lumen",
    name: "Lumen",
    description: "Dark and futuristic, with glowing gradients, glass cards and a technical grid.",
    category: "STEM & tech schools",
    tier: "premium",
    surface: "dark-bg",
    Component: LumenTemplate,
  },
  {
    id: "atlas",
    name: "Atlas",
    description: "Bold and youthful, with thick outlines, hard shadows and sticker-style badges.",
    category: "Secondary schools",
    tier: "premium",
    Component: AtlasTemplate,
  },
  {
    id: "campus",
    name: "Campus",
    description: "Confident and institutional, with a split hero, quick-facts strip and sharp grid.",
    category: "Colleges & large schools",
    tier: "premium",
    Component: CampusTemplate,
  },
  {
    id: "bloom",
    name: "Bloom",
    description: "Soft and graceful, with oval photos, hairline details and airy serif type.",
    category: "Private & girls' schools",
    tier: "premium",
    Component: BloomTemplate,
  },
  {
    id: "summit",
    name: "Summit",
    description: "Energetic and high-contrast, with condensed type, diagonal cuts and a bright accent.",
    category: "Sports-forward schools",
    tier: "premium",
    surface: "dark-bg",
    Component: SummitTemplate,
  },
  {
    id: "mosaic",
    name: "Mosaic",
    description: "Colourful geometric tiles with playful shapes, in a modular grid.",
    category: "Creative & primary schools",
    tier: "premium",
    Component: MosaicTemplate,
  },
  {
    id: "serene",
    name: "Serene",
    description: "Swiss-style minimal, with hairline rules, numbered sections and lots of space.",
    category: "Any school",
    tier: "premium",
    Component: SereneTemplate,
  },
  {
    id: "royal",
    name: "Royal",
    description: "Ceremonial and symmetrical, with a crest masthead, gold details and framed photos.",
    category: "Traditional academies",
    tier: "premium",
    Component: RoyalTemplate,
  },
  {
    id: "ember",
    name: "Ember",
    description: "Warm editorial magazine style, with expressive serif type and offset layouts.",
    category: "Community & faith schools",
    tier: "premium",
    Component: EmberTemplate,
  },
  {
    id: "aurora",
    name: "Aurora",
    description: "Dreamy pastel gradients, frosted glass cards and soft rounded shapes.",
    category: "Modern private schools",
    tier: "premium",
    Component: AuroraTemplate,
  },
  {
    id: "orchard",
    name: "Orchard",
    description: "Fresh and juicy, with hand-drawn squiggles, tilted photos and scalloped edges.",
    category: "Primary schools",
    tier: "premium",
    Component: OrchardTemplate,
  },
  {
    id: "slate",
    name: "Slate",
    description: "Architectural and monochrome, with big numerals, thin rules and one sharp accent.",
    category: "Secondary & colleges",
    tier: "premium",
    Component: SlateTemplate,
  },
  {
    id: "nova",
    name: "Nova",
    description: "Cosmic and curious, with a night-sky backdrop, orbit rings and a glowing accent.",
    category: "Science-minded schools",
    tier: "premium",
    surface: "dark-bg",
    Component: NovaTemplate,
  },
  {
    id: "parchment",
    name: "Parchment",
    description: "Bookish and typographic, with paper tones, drop caps and roman-numeral sections.",
    category: "Grammar & literary schools",
    tier: "premium",
    Component: ParchmentTemplate,
  },
  {
    id: "harbor",
    name: "Harbor",
    description: "Fresh nautical navy and white, with stripes, ropes and a wave-cut hero.",
    category: "International schools",
    tier: "premium",
    Component: HarborTemplate,
  },
  {
    id: "pixel",
    name: "Pixel",
    description: "Playful retro-game details, chunky corners and level-style stats.",
    category: "Tech & coding clubs",
    tier: "premium",
    surface: "dark-bg",
    Component: PixelTemplate,
  },
  {
    id: "savanna",
    name: "Savanna",
    description: "Warm earth tones with woven geometric borders, arches and a sun-disc hero.",
    category: "Proudly African schools",
    tier: "premium",
    Component: SavannaTemplate,
  },
  {
    id: "crayon",
    name: "Crayon",
    description: "Hand-drawn, children's-book charm with wobbly borders and doodles.",
    category: "Nursery schools",
    tier: "premium",
    Component: CrayonTemplate,
  },
  {
    id: "vertex",
    name: "Vertex",
    description: "Confident and corporate, with angled edges, bold blocks and an overlapping stat band.",
    category: "Large & multi-branch schools",
    tier: "premium",
    Component: VertexTemplate,
  },
];

/** Unknown or missing ids fall back to the default, so a template the backend knows but this build doesn't never breaks a site. */
export const getTemplate = (id?: string | null): TemplateMeta => TEMPLATES.find(template => template.id === id) ?? TEMPLATES[0];

/** True when the school may not use this template yet. Always false while paid templates are off. */
export const isTemplateLocked = (template: TemplateMeta, ownedIds: string[] = []): boolean =>
  PAID_TEMPLATES_ENABLED && template.tier === "premium" && !ownedIds.includes(template.id);
