import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

type Props = {
  value: string;
  onChange: (value: string) => void;
  options: (string | { value: string; label: string })[];
  label?: string;
  className?: string;
};

export const OptionSelect = ({ value, onChange, options, label, className }: Props) => (
  <Select value={value} onValueChange={onChange}>
    <SelectTrigger
      aria-label={label}
      className={cn("border-border-darker bg-bg-default text-text-default w-full rounded-xl data-[size=default]:h-11", className)}
    >
      <SelectValue />
    </SelectTrigger>
    <SelectContent className="bg-bg-card">
      {options.map(option => {
        const item = typeof option === "string" ? { value: option, label: option } : option;
        return (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        );
      })}
    </SelectContent>
  </Select>
);
