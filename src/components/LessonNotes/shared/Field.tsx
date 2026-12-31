import { cn } from "@/lib/utils";
import { ReactNode } from "react";

/** A labelled form control with optional help text. Pass `group` when it wraps several controls. */
export const Field = ({
  label,
  hint,
  group,
  className,
  children,
}: {
  label: ReactNode;
  hint?: ReactNode;
  group?: boolean;
  className?: string;
  children: ReactNode;
}) => {
  const Wrapper = group ? "div" : "label";
  return (
    <Wrapper className={cn("text-text-default flex flex-col gap-1.5 text-sm font-medium", className)}>
      <span>{label}</span>
      {children}
      {hint && <span className="text-text-muted text-xs font-normal">{hint}</span>}
    </Wrapper>
  );
};
