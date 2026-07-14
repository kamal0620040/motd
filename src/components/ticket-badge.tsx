import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export type TicketStatus = "new" | "open" | "pending" | "resolved" | "closed";
export type TicketPriority = "low" | "medium" | "high" | "urgent";

const ticketBadgeVariants = cva(
  "inline-flex items-center justify-center rounded-full px-3 py-0.5 text-xs font-semibold tracking-wide transition-colors border shadow-none",
  {
    variants: {
      type: {
        // Status Mappings
        new: "bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-900/30",
        open: "bg-rose-50 text-rose-600 border-rose-100 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-900/30",
        pending: "bg-amber-50 text-amber-600 border-amber-100 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-900/30",
        resolved: "bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-900/30",
        closed: "bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-900/30",

        // Priority Mappings
        low: "bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-900/30",
        medium: "bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-900/30",
        high: "bg-amber-50 text-amber-600 border-amber-100 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-900/30",
        urgent: "bg-rose-50 text-rose-600 border-rose-100 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-900/30",
      },
    },
    defaultVariants: {
      type: "new",
    },
  }
);

interface TicketBadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof ticketBadgeVariants> {
  value: TicketStatus | TicketPriority;
}

export function TicketBadge({ value, className, ...props }: TicketBadgeProps) {
  // Format value for display (e.g., "open" -> "Open", "medium" -> "Medium")
  const label = value.charAt(0).toUpperCase() + value.slice(1);

  return (
    <Badge
      variant="outline"
      className={cn(ticketBadgeVariants({ type: value }), className)}
      {...props}
    >
      {label}
    </Badge>
  );
}