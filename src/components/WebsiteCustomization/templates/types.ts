import { ComponentType } from "react";
import { WebsiteConfig } from "../types";

/** The template every school starts on, and the one used when a saved id is unknown. */
export const DEFAULT_TEMPLATE_ID = "classic";

export interface TemplateProps {
  config: WebsiteConfig;
  // false (default) for every in-app preview surface — the embedded editor panel and the staff
  // preview tab both render this as a static mockup. true only for the real public /site/[slug]
  // route, where links must actually navigate.
  interactive?: boolean;
}

export type TemplateTier = "free" | "premium";

export interface TemplateMeta {
  /** Stable id saved on the school's website (`templateId`). Never rename one that has shipped. */
  id: string;
  name: string;
  description: string;
  /** Short label shown on the card, e.g. "Primary", "Secondary". */
  category: string;
  tier: TemplateTier;
  /** Whether the school colour sits on light or dark surfaces. Used to keep the colour readable. Defaults to "light-bg". */
  surface?: "light-bg" | "dark-bg";
  /** Price in naira, only for premium templates. The backend catalog becomes the source of truth once billing exists. */
  priceNgn?: number;
  Component: ComponentType<TemplateProps>;
}
