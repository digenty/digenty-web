"use client";

import { memo, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Check, LayoutTemplate } from "lucide-react";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import { canManageWebsiteCustomization } from "@/lib/permissions/website-customization";
import { cn } from "@/lib/utils";
import { useWebsiteCustomization } from "../context";
import { SectionCard } from "../SectionCard";
import { isTemplateLocked, PAID_TEMPLATES_ENABLED, TEMPLATES, getTemplate } from "../templates/registry";
import { readableAccent } from "../templates/shared";
import { TemplateMeta } from "../templates/types";
import { WebsiteConfig } from "../types";

// The width a template is laid out at before being shrunk into its thumbnail, so it looks like a desktop site.
const DESIGN_WIDTH = 1200;

// A thumbnail only shows the top of the site, so everything below the intro is switched off. That keeps a
// dozen live previews cheap enough that the editor stays responsive while typing.
const thumbnailConfig = (config: WebsiteConfig): WebsiteConfig => ({
  ...config,
  team: { ...config.team, visible: false },
  gallery: { ...config.gallery, visible: false },
  testimonials: { ...config.testimonials, visible: false },
  news: { ...config.news, visible: false },
  events: { ...config.events, visible: false },
  faq: { ...config.faq, visible: false },
  admissions: { ...config.admissions, visible: false },
  contact: { ...config.contact, visible: false },
  footer: { ...config.footer, visible: false },
});

const TemplateThumbnail = memo(function TemplateThumbnail({ template, config }: { template: TemplateMeta; config: WebsiteConfig }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.2);
  // Templates are only drawn once their card scrolls near the screen.
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const update = () => setScale(box.clientWidth / DESIGN_WIDTH);
    update();
    const resize = new ResizeObserver(update);
    resize.observe(box);
    const visibility = new IntersectionObserver(entries => entries.some(entry => entry.isIntersecting) && setSeen(true), { rootMargin: "200px" });
    visibility.observe(box);
    return () => {
      resize.disconnect();
      visibility.disconnect();
    };
  }, []);

  const { Component } = template;

  return (
    <div ref={boxRef} aria-hidden className="bg-bg-muted pointer-events-none relative h-36 w-full overflow-hidden">
      {seen && (
        <div className="@container absolute top-0 left-0 origin-top-left bg-white" style={{ width: DESIGN_WIDTH, transform: `scale(${scale})` }}>
          <Component config={{ ...config, theme: { ...config.theme, primaryColor: readableAccent(config.theme.primaryColor, template.surface) } }} />
        </div>
      )}
    </div>
  );
});

export const TemplateSection = () => {
  const { config, patchSection, startEdit, disabled } = useWebsiteCustomization();
  const { permissions } = useLoggedInUser();
  const canManage = canManageWebsiteCustomization(permissions);
  // Previews trail behind typing instead of re-rendering every template on each keystroke.
  const previewConfig = useDeferredValue(config);
  const thumbnailSource = useMemo(() => thumbnailConfig(previewConfig), [previewConfig]);
  const selectedId = getTemplate(config.theme.templateId).id;
  // A saved site opens read-only. Clicking a template there is how you try one on, so it switches to edit mode
  // (Cancel puts the old one back, nothing is saved until Save). Only people who can edit may do that.
  const viewMode = disabled;

  return (
    <SectionCard icon={<LayoutTemplate className="text-icon-default" />} title="Template" defaultOpen>
      <div className="flex flex-col gap-1">
        <p className="text-text-muted text-xs">
          Pick the look of your website. Your text, photos and colour stay the same when you switch, so you can try them all.
        </p>
        {viewMode && canManage && (
          <p className="text-text-muted text-xs">Click a template to preview it. Press Save to keep it, or Cancel to go back.</p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {TEMPLATES.map(template => {
          const selected = template.id === selectedId;
          const locked = isTemplateLocked(template);
          const unavailable = locked || (viewMode && !canManage);
          const choose = (id: string) => {
            if (unavailable) return;
            if (viewMode) startEdit();
            patchSection("theme", { templateId: id });
          };

          // The card is a div, not a <button>: each thumbnail contains the templates' own buttons, and a button
          // inside a button is invalid HTML that the browser "repairs" by tearing the card apart.
          return (
            <div
              key={template.id}
              role="button"
              tabIndex={unavailable ? -1 : 0}
              aria-disabled={unavailable}
              onClick={() => choose(template.id)}
              onKeyDown={e => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  choose(template.id);
                }
              }}
              aria-pressed={selected}
              className={cn(
                "bg-bg-card flex cursor-pointer flex-col overflow-hidden rounded-lg border text-left transition-colors aria-disabled:cursor-not-allowed aria-disabled:opacity-60",
                selected ? "border-border-highlight ring-border-highlight ring-1" : "border-border-default hover:border-border-darker",
              )}
            >
              <TemplateThumbnail template={template} config={thumbnailSource} />
              <div className="border-border-default flex flex-col gap-1 border-t px-3 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-text-default text-sm font-semibold">{template.name}</span>
                  {selected && (
                    <span className="bg-bg-state-primary text-text-white-default flex size-4 items-center justify-center rounded-full">
                      <Check className="size-3" />
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-text-muted text-xs">{template.category}</span>
                  {template.tier === "premium" && (
                    <span className="bg-bg-state-soft text-text-default text-2xs rounded-full px-2 py-0.5 font-medium">
                      {PAID_TEMPLATES_ENABLED
                        ? `Premium${template.priceNgn ? ` · ₦${template.priceNgn.toLocaleString()}` : ""}`
                        : "Premium · free for now"}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </SectionCard>
  );
};
