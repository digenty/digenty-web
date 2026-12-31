import { Switch } from "@/components/ui/switch";

type Props = { title: string; description: string; checked: boolean; onChange: (checked: boolean) => void };

export const ToggleRow = ({ title, description, checked, onChange }: Props) => (
  <div className="flex items-center justify-between gap-4 py-2">
    <div className="min-w-0">
      <p className="text-text-default text-sm font-medium">{title}</p>
      <p className="text-text-muted text-xs">{description}</p>
    </div>
    <Switch aria-label={title} checked={checked} onCheckedChange={onChange} />
  </div>
);
