"use client";

import { useMemo } from "react";

import { useIsClient } from "@/hooks/useIsClient";

import { cleanHtml } from "../richText";

/** What a teacher wrote in a writing box, read only. */
export const RichText = ({ html }: { html: string }) => {
  const isClient = useIsClient();
  const clean = useMemo(() => (isClient ? cleanHtml(html) : ""), [isClient, html]);
  return (
    <div
      className="tiptap-editor text-text-subtle min-w-0 overflow-x-auto text-sm leading-6 wrap-anywhere"
      dangerouslySetInnerHTML={{ __html: clean }}
    />
  );
};
