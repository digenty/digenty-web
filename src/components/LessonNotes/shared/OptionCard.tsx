import { cn } from "@/lib/utils";
import { Check } from "lucide-react";
import { ReactNode } from "react";

type Props = {
  title: ReactNode;
  description?: ReactNode;
  /** Leading tile or avatar. */
  leading?: ReactNode;
  selected?: boolean;
  onClick: () => void;
  role?: "radio" | "checkbox";
};

/** A large tappable choice with a title, a line of help and a tick when chosen. */
export const OptionCard = ({ title, description, leading, selected, onClick, role }: Props) => (
  <button
    type="button"
    role={role}
    aria-checked={role ? !!selected : undefined}
    aria-pressed={role ? undefined : selected}
    onClick={onClick}
    className={cn(
      "flex w-full cursor-pointer items-center gap-3 rounded-xl border-2 p-3 text-left transition-colors",
      selected ? "border-border-highlight bg-bg-badge-blue" : "border-border-default bg-bg-default hover:bg-bg-muted",
    )}
  >
    {leading}
    <span className="min-w-0 flex-1">
      <span className="text-text-default block text-sm font-semibold">{title}</span>
      {description && <span className="text-text-muted block text-sm">{description}</span>}
    </span>
    {selected !== undefined && <Check aria-hidden className={cn("text-bg-basic-blue-strong size-4 shrink-0", !selected && "invisible")} />}
  </button>
);
