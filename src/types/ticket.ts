export type TicketStatus = "new" | "open" | "pending" | "resolved" | "closed";

export type TicketPriority = "low" | "medium" | "high" | "urgent";

export type Ticket = {
  id: string;
  organizationId: string;
  number: number;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  requesterName: string;
  requesterEmail: string;
  assigneeId: string | null;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  tags: string[];
};