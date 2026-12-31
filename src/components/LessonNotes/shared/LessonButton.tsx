import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ComponentProps } from "react";

const TONES = {
  primary: "border-transparent bg-[#FFB8E8] text-[#1c1b29] hover:bg-[#ffa6e2]!",
  dark: "bg-bg-inverted text-text-inverted-default hover:bg-bg-inverted! border-transparent hover:opacity-90",
  secondary: "border-border-darker bg-bg-card text-text-default",
};

type Props = Omit<ComponentProps<typeof Button>, "variant"> & { tone?: keyof typeof TONES };

export const LessonButton = ({ tone = "secondary", className, type = "button", ...props }: Props) => (
  <Button type={type} className={cn("h-10 rounded-xl border px-4", TONES[tone], className)} {...props} />
);
