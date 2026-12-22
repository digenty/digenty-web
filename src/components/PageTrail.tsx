import { cn } from "@/lib/utils";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Fragment } from "react";

export type PageTrailItem = { label: string; href?: string };

/**
 * Small trail above a page title, e.g. "Classes & Subjects / All Classes".
 * Every item with an href is a button that navigates there, so the trail doubles as the way back; the last item is the current page.
 */
export const PageTrail = ({ items, className }: { items: PageTrailItem[]; className?: string }) => (
  <nav aria-label="Breadcrumb" className={cn("text-text-muted flex flex-wrap items-center gap-1 text-xs", className)}>
    {items.map((item, index) => (
      <Fragment key={`${item.label}-${index}`}>
        {index > 0 && <span aria-hidden>/</span>}
        {item.href ? (
          <Link
            href={item.href}
            className="border-border-default bg-bg-default hover:bg-bg-state-soft hover:text-text-default flex items-center gap-1 rounded-md border px-2 py-0.5 font-medium transition-colors"
          >
            {index === 0 && <ArrowLeft className="size-3" />}
            {item.label}
          </Link>
        ) : (
          <span className="text-text-default font-medium">{item.label}</span>
        )}
      </Fragment>
    ))}
  </nav>
);
