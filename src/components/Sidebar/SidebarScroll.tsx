import { ArrowDown } from "lucide-react";
import { ReactNode, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

/** The scrolling part of the side menu. On short screens a "More" button shows that there are items further down. */
export const SidebarScroll = ({ children, className, collapsed }: { children: ReactNode; className?: string; collapsed?: boolean }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [hasMore, setHasMore] = useState(false);

  const update = () => {
    const el = scrollRef.current;
    if (el) setHasMore(el.scrollHeight - el.scrollTop - el.clientHeight > 8);
  };

  useEffect(() => {
    const observer = new ResizeObserver(update);
    if (scrollRef.current) observer.observe(scrollRef.current);
    if (contentRef.current) observer.observe(contentRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="relative min-h-0 flex-1">
      <div
        ref={scrollRef}
        onScroll={update}
        className={cn("h-full overflow-y-auto", collapsed ? "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden" : "[scrollbar-width:thin]")}
      >
        <div ref={contentRef} className={className}>
          {children}
        </div>
      </div>
      {hasMore && (
        <div className="from-bg-subtle pointer-events-none absolute inset-x-0 bottom-0 flex justify-center bg-gradient-to-t from-60% to-transparent pt-6 pb-1">
          <button
            type="button"
            tabIndex={-1}
            aria-label="Show more menu items"
            onClick={() => scrollRef.current?.scrollBy({ top: scrollRef.current.clientHeight * 0.7, behavior: "smooth" })}
            className={cn(
              "border-border-default bg-bg-default text-text-subtle shadow-light pointer-events-auto flex cursor-pointer items-center gap-1 rounded-full border py-1 text-xs font-medium",
              collapsed ? "px-1" : "px-3",
            )}
          >
            {!collapsed && "More"} <ArrowDown className="size-3" />
          </button>
        </div>
      )}
    </div>
  );
};
