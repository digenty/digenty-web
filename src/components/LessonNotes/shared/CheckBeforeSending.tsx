import { Lock } from "lucide-react";

/** Reminds teachers that sending locks the note, before they send it. */
export const CheckBeforeSending = ({ checkerLower }: { checkerLower: string }) => (
  <div role="note" className="bg-bg-badge-amber flex items-start gap-2.5 rounded-xl p-3.5">
    <Lock className="text-bg-basic-amber-strong mt-0.5 size-4 shrink-0" />
    <p className="text-text-default text-sm leading-5">
      <b className="font-semibold">Read it carefully before you send it.</b> After that, you must ask the {checkerLower} before you can change it.
    </p>
  </div>
);
