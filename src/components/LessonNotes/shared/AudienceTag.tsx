import { Eye, Lock } from "lucide-react";

import { Tag } from "./Tag";

export const AudienceTag = ({ forStudents }: { forStudents: boolean }) =>
  forStudents ? (
    <Tag className="bg-bg-badge-blue text-bg-basic-blue-strong">
      <Eye />
      Students see this
    </Tag>
  ) : (
    <Tag>
      <Lock />
      Only staff see this
    </Tag>
  );
