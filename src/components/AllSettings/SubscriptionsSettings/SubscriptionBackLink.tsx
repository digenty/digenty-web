import Link from "next/link";
import { ArrowLeftS } from "@digenty/icons";

interface SubscriptionBackLinkProps {
  href: string;
}

export const SubscriptionBackLink = ({ href }: SubscriptionBackLinkProps) => (
  <Link
    href={href}
    className="border-border-default bg-bg-default text-text-default hover:bg-bg-state-ghost-hover flex h-10 w-fit cursor-pointer items-center gap-1 rounded-xl border pr-4 pl-2 text-sm font-medium whitespace-nowrap transition-colors"
  >
    <ArrowLeftS fill="var(--color-icon-default-subtle)" className="h-5 w-5" />
    Back
  </Link>
);
