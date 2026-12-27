"use client";

import { ComponentProps, useState } from "react";
import { Input } from "@/components/ui/input";

type MoneyInputProps = Omit<ComponentProps<typeof Input>, "type" | "value" | "onChange"> & {
  value: number | string;
  onValueChange: (value: string) => void;
};

const withCommas = (value: number | string) => {
  if (value === "" || Number.isNaN(Number(value))) return "";
  return Number(value).toLocaleString("en-US", { maximumFractionDigits: 2 });
};

/** Amount box: plain digits while typing, "12,500" once you leave it. Negative amounts and letters can't be entered. */
export const MoneyInput = ({ value, onValueChange, onFocus, onBlur, ...props }: MoneyInputProps) => {
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <Input
      {...props}
      type="text"
      inputMode="decimal"
      value={draft ?? withCommas(value)}
      onFocus={event => {
        setDraft(Number(value) === 0 ? "" : String(value));
        onFocus?.(event);
      }}
      onChange={event => {
        const next = event.target.value.replaceAll(",", "");
        if (!/^\d*\.?\d{0,2}$/.test(next)) return;
        setDraft(next);
        onValueChange(next === "." ? "" : next);
      }}
      onBlur={event => {
        setDraft(null);
        onBlur?.(event);
      }}
    />
  );
};
