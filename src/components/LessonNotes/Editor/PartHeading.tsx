import { ReactNode } from "react";

type Props = { title: ReactNode; description: string; icon: ReactNode; tag?: ReactNode };

export const PartHeading = ({ title, description, icon, tag }: Props) => (
  <div className="flex flex-wrap items-center gap-3">
    {icon}
    <div className="min-w-0 flex-1 basis-52">
      <h2 className="text-text-default text-lg font-semibold">{title}</h2>
      {description && <p className="text-text-muted text-sm">{description}</p>}
    </div>
    {tag}
  </div>
);
