import { ReactNode } from "react";

import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";

import { IconTile } from "./LessonCard";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  eyebrow: string;
  title: string;
  icon: ReactNode;
  iconClassName: string;
  footer?: ReactNode;
  children: ReactNode;
};

/** Side panel used for the short lesson note tasks: reminders, starting a note, editing a week. */
export const LessonSheet = ({ open, onOpenChange, eyebrow, title, icon, iconClassName, footer, children }: Props) => (
  <Sheet open={open} onOpenChange={onOpenChange}>
    <SheetContent className="bg-bg-card border-border-default w-full gap-0 p-0 sm:max-w-140">
      <div className="border-border-default flex items-center gap-3 border-b p-5 pr-12">
        <IconTile className={iconClassName}>{icon}</IconTile>
        <div className="min-w-0">
          <SheetDescription className="text-text-muted text-xs">{eyebrow}</SheetDescription>
          <SheetTitle className="text-text-default text-lg font-semibold">{title}</SheetTitle>
        </div>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-5">{children}</div>
      {footer && <div className="border-border-default bg-bg-card-subtle flex flex-wrap items-center justify-end gap-2 border-t p-4">{footer}</div>}
    </SheetContent>
  </Sheet>
);
