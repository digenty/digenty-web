import { cn } from "@/lib/utils";
import { ComponentProps, ReactNode } from "react";

export const LessonCard = ({ className, ...props }: ComponentProps<"section">) => (
  <section
    className={cn("border-border-default bg-bg-default shadow-light flex min-w-0 flex-col gap-4 rounded-2xl border p-4 md:p-5", className)}
    {...props}
  />
);

export const CardHeading = ({ title, description, id }: { title: ReactNode; description?: ReactNode; id?: string }) => (
  <div className="flex min-w-0 flex-col gap-1">
    <h2 id={id} className="text-text-default text-base font-semibold">
      {title}
    </h2>
    {description && <p className="text-text-muted text-sm leading-5">{description}</p>}
  </div>
);

export const IconTile = ({ children, className }: { children: ReactNode; className: string }) => (
  <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl text-[#1c1b29] [&_svg]:size-5", className)}>{children}</span>
);
