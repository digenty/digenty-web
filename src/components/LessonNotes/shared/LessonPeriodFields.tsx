"use client";

import { useLessonTerms } from "@/hooks/useLessonTerms";

import { DAYS, dayLabel, termWeeks, weekLabel } from "../period";
import { LessonPeriod } from "../types";
import { Field } from "./Field";
import { LessonButton } from "./LessonButton";
import { OptionSelect } from "./OptionSelect";

const CURRENT_TERM = "current";

const dayClass = (isOn: boolean) => (isOn ? "border-border-highlight bg-bg-badge-blue rounded-full border-2" : "rounded-full");

type Props = {
  value: LessonPeriod;
  onChange: (value: LessonPeriod) => void;
  /** Hides the days, for formats that cover a whole week. */
  wholeWeek?: boolean;
};

/** Term, week and day pickers for the lesson a note is for. */
export const LessonPeriodFields = ({ value, onChange, wholeWeek }: Props) => {
  const { terms, activeTerm, labelFor } = useLessonTerms();
  const term = terms.find(item => item.termId === value.termId) ?? activeTerm;
  const weeks = termWeeks(term);
  const week = weeks.find(item => item.number === value.week) ?? weeks[0];

  const toggleDay = (day: string) => {
    const days = value.days.includes(day) ? value.days.filter(item => item !== day) : [...value.days, day];
    onChange({ ...value, days: DAYS.filter(item => days.includes(item)) });
  };

  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Term" group>
          <OptionSelect
            label="Term"
            value={term ? String(term.termId) : CURRENT_TERM}
            onChange={id => id !== CURRENT_TERM && onChange({ ...value, termId: Number(id), week: 1 })}
            options={
              terms.length
                ? terms.map(item => ({ value: String(item.termId), label: labelFor(item.termId) }))
                : [{ value: CURRENT_TERM, label: labelFor() }]
            }
          />
        </Field>
        <Field label="Week" group>
          <OptionSelect
            label="Week"
            value={String(week.number)}
            onChange={number => onChange({ ...value, week: Number(number) })}
            options={weeks.map(item => ({ value: String(item.number), label: weekLabel(item) }))}
          />
        </Field>
      </div>
      {!wholeWeek && (
        <Field label="Which days?" hint="Keep “Whole week” for one note covering the week, or tap the days you want." group>
          <div className="flex flex-wrap gap-2">
            <LessonButton aria-pressed={!value.days.length} className={dayClass(!value.days.length)} onClick={() => onChange({ ...value, days: [] })}>
              Whole week
            </LessonButton>
            {DAYS.map(day => (
              <LessonButton
                key={day}
                aria-pressed={value.days.includes(day)}
                className={dayClass(value.days.includes(day))}
                onClick={() => toggleDay(day)}
              >
                {dayLabel(day, week.monday)}
              </LessonButton>
            ))}
          </div>
        </Field>
      )}
    </>
  );
};
