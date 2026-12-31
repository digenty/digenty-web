import { Textarea } from "@/components/ui/textarea";

import { Field } from "../shared/Field";
import { areaClass } from "../shared/styles";
import { PartFieldsProps } from "./types";

export const PreparationFields = ({ content, onChange }: PartFieldsProps) => (
  <>
    <Field label="What do students already know?">
      <Textarea
        rows={3}
        value={content.priorKnowledge ?? ""}
        onChange={event => onChange({ priorKnowledge: event.target.value })}
        className={areaClass}
      />
    </Field>
    <Field label="Teaching materials" hint="Books with page numbers, charts, real objects.">
      <Textarea rows={3} value={content.materials ?? ""} onChange={event => onChange({ materials: event.target.value })} className={areaClass} />
    </Field>
  </>
);
