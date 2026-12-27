import { Draft } from "@digenty/icons";
import { Check, TriangleAlert, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "../ui/badge";

const STOCK_BADGES: Record<string, { label: string; className: string }> = {
  IN_STOCK: { label: "In Stock", className: "bg-bg-badge-green text-bg-basic-green-strong" },
  LOW_STOCK: { label: "Low Stock", className: "bg-bg-badge-orange text-bg-basic-orange-strong" },
  OUT_OF_STOCK: { label: "Out of Stock", className: "bg-bg-badge-red text-bg-basic-red-strong" },
};

/** Takes the backend value ("OUT_OF_STOCK") or a label ("Out of Stock"). */
export const stockStatus = (status: string) => {
  const badge =
    STOCK_BADGES[
      status
        .trim()
        .toUpperCase()
        .replace(/[\s-]+/g, "_")
    ];
  if (!badge) return <span className="text-text-muted text-xs">{status || "--"}</span>;
  return (
    <Badge className={cn("border-border-default h-5 rounded-md text-xs font-medium", badge.className)}>
      <span>{badge.label}</span>
    </Badge>
  );
};

export const getStatusBadge = (status: string) => {
  switch (status.toLowerCase()) {
    case "paid":
      return (
        <Badge className="bg-bg-badge-green text-bg-basic-green-strong border-border-default h-5 rounded-md text-xs font-medium">
          <Check className="size-3" />
          <span>Paid</span>
        </Badge>
      );
    case "active":
      return (
        <Badge className="bg-bg-badge-green text-bg-basic-green-strong border-border-default h-5 rounded-md text-xs font-medium">
          <span>Active</span>
        </Badge>
      );

    case "inactive":
      return (
        <Badge className="bg-bg-badge-red text-bg-basic-red-strong border-border-default h-5 rounded-md text-xs font-medium">
          <span>Inactive</span>
        </Badge>
      );
    case "successful":
      return (
        <Badge className="bg-bg-badge-green text-bg-basic-green-strong border-border-default h-5 rounded-md text-xs font-medium">
          <Check className="size-3" />
          <span>Successful</span>
        </Badge>
      );
    case "unpaid":
      return (
        <Badge className="bg-bg-badge-red text-bg-basic-red-strong border-border-default h-5 rounded-md text-xs font-medium">
          <X className="size-3" />
          <span>Unpaid</span>
        </Badge>
      );
    case "partially paid":
      return (
        <Badge className="bg-bg-badge-orange text-bg-basic-orange-strong border-border-default h-5 rounded-md text-xs font-medium">
          <TriangleAlert className="size-3" />
          <span>Partially Paid</span>
        </Badge>
      );
    case "pending":
      return (
        <Badge className="bg-bg-badge-orange text-bg-basic-orange-strong border-border-default h-5 rounded-md text-xs font-medium">
          <span>Pending</span>
        </Badge>
      );
    case "draft":
      return (
        <Badge className="border-border-default bg-bg-badge-default text-text-subtle h-5 rounded-md text-xs font-medium">
          <Draft className="size-3" fill="var(--color-icon-default-muted)" />
          <span>Draft</span>
        </Badge>
      );
    case "required":
      return (
        <Badge className="bg-bg-badge-fuchsia text-bg-basic-fuchsia-strong border-border-default h-5 rounded-md text-xs font-medium">
          <span>Required</span>
        </Badge>
      );
    default:
      return (
        <Badge className="bg-bg-badge-default text-text-subtle border-border-default h-5 rounded-md text-xs font-medium!">
          <span className="capitalize">{status}</span>
        </Badge>
      );
  }
};

export const staffStatusBadge = (status: string) => {
  const palette = [
    "bg-bg-badge-lime text-bg-basic-lime-strong",
    "bg-bg-badge-blue text-bg-basic-blue-strong",
    "bg-bg-badge-cyan text-bg-basic-cyan-strong",
    "bg-bg-badge-pink text-bg-basic-pink-strong",
    "bg-bg-badge-orange text-bg-basic-orange-strong",
    "bg-bg-badge-fuchsia text-bg-basic-fuchsia-strong",
    "bg-bg-badge-violet text-bg-basic-violet-strong",
  ];

  const hash = status.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const colors = palette[hash % palette.length];

  return (
    <Badge className={`${colors} border-border-default h-5 rounded-md text-xs font-medium`}>
      <span>{status}</span>
    </Badge>
  );
};

export const paymentStatus = (status: string) => {
  switch (status) {
    case "Paid":
      return <Badge className="bg-bg-badge-green text-bg-basic-green-strong border-border-default h-5 rounded-md text-xs font-medium">Paid</Badge>;

    case "Failed":
      return (
        <Badge className="bg-bg-badge-red text-bg-basic-red-strong border-border-default h-5 rounded-md text-xs font-medium">
          <span>Failed</span>
        </Badge>
      );

    case "Pending":
      return (
        <Badge className="bg-bg-badge-orange text-bg-basic-orange-strong border-border-default h-5 rounded-md text-xs font-medium">
          <span>Pending</span>
        </Badge>
      );

    default:
      return <div className=""></div>;
  }
};
