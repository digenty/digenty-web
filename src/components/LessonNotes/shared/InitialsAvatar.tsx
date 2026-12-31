import { cn } from "@/lib/utils";

const TONES = ["bg-[#FFD166]", "bg-[#C7DCFF]", "bg-[#D6C2FF]", "bg-[#FFB8E8]", "bg-[#ABEFC6]"];

const initialsOf = (name: string) =>
  name
    .split(" ")
    .map(part => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export const InitialsAvatar = ({ name, className }: { name: string; className?: string }) => {
  // The same name always gets the same colour.
  const tone = TONES[[...name].reduce((sum, char) => sum + char.charCodeAt(0), 0) % TONES.length];
  return (
    <span
      aria-hidden
      className={cn("flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-[#1c1b29]", tone, className)}
    >
      {initialsOf(name)}
    </span>
  );
};
