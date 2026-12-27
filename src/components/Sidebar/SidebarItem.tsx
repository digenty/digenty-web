import { ComponentProps, ElementType, SVGProps } from "react";

import { cn } from "@/lib/utils";

type SidebarItemProps = ComponentProps<"button"> & {
  icon: ElementType<SVGProps<SVGSVGElement>>;
  label: string;
  isActive?: boolean;
  /** Icon only; the label is then read out by screen readers instead. */
  collapsed?: boolean;
};

/** One entry of the side menu. A real button, so it can be reached and opened with the keyboard. */
export const SidebarItem = ({ icon: Icon, label, isActive, collapsed, className, ...props }: SidebarItemProps) => (
  <button
    type="button"
    aria-label={collapsed ? label : undefined}
    aria-current={isActive ? "page" : undefined}
    className={cn(
      "focus-visible:ring-border-highlight flex w-full cursor-pointer items-center gap-[11px] rounded-md px-2 py-2 text-left focus-visible:ring-2 focus-visible:outline-none",
      className,
      collapsed && "justify-center px-0",
      isActive && "bg-bg-state-primary",
    )}
    {...props}
  >
    <Icon fill={isActive ? "var(--color-icon-white-default)" : "var(--color-icon-default-subtle)"} />
    {!collapsed && <span className={cn("text-sm leading-5 font-medium", isActive ? "text-text-white-default" : "text-text-subtle")}>{label}</span>}
  </button>
);
