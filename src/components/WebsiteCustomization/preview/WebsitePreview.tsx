"use client";

import { getTemplate } from "../templates/registry";
import { readableAccent } from "../templates/shared";
import { TemplateProps } from "../templates/types";

/**
 * Renders the school's site with whichever template it has chosen (`config.theme.templateId`).
 * Every preview surface and the public site go through here, so they always agree on the design.
 */
export const WebsitePreview = ({ config, interactive = false }: TemplateProps) => {
  const { Component, surface } = getTemplate(config.theme.templateId);
  // Keep a school's colour readable (a pale yellow would make white button text unreadable). Applies to every template, Classic included.
  const primaryColor = readableAccent(config.theme.primaryColor, surface);
  return <Component config={{ ...config, theme: { ...config.theme, primaryColor } }} interactive={interactive} />;
};
