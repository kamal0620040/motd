import {
  organizations,
  tickets as seedTickets,
  users as seedUsers,
} from "./data";

import { canViewTicket, effectiveOrg } from "@/utils/auth";

import type { RolePermissions,  User } from "@/types/user";
import type { Ticket } from "@/types/ticket";

let ticketDb = structuredClone(seedTickets);

const userDb = structuredClone(seedUsers);

const delay = () => new Promise((resolve) => setTimeout(resolve, 550));

export const api = {
  async organizations(user: User) {
    await delay();
    return organizations.filter(
      (o) => !user.organizationId || o.id === user.organizationId,
    );
  },

  async staff(orgId: string) {
    await delay();
    return userDb.filter((u) => u.organizationId === orgId);
  },

  async tickets(user: User, selectedOrg: string, matrix: RolePermissions) {
    await delay();
    return ticketDb.filter((t) => canViewTicket(user, t, selectedOrg, matrix));
  },

  async ticket(
    id: string,
    user: User,
    selectedOrg: string,
    matrix: RolePermissions,
  ) {
    await delay();
    const t = ticketDb.find((x) => x.id === id);
    return t && canViewTicket(user, t, selectedOrg, matrix) ? t : null;
  },

  async saveTicket(input: Partial<Ticket>, user: User, selectedOrg: string) {
    await delay();
    const orgId = effectiveOrg(user, selectedOrg);
    if (input.id) {
      ticketDb = ticketDb.map((t) =>
        t.id === input.id
          ? ({
              ...t,
              ...input,
              organizationId: t.organizationId,
              updatedAt: new Date().toISOString(),
            } as Ticket)
          : t,
      );
      return ticketDb.find((t) => t.id === input.id)!;
    }

    const ticket: Ticket = {
      id: crypto.randomUUID(),
      number: Math.max(...ticketDb.map((t) => t.number)) + 1,
      organizationId: orgId,
      title: input.title!,
      description: input.description!,
      priority: input.priority ?? "medium",
      status: input.status ?? "new",
      requesterName: input.requesterName!,
      requesterEmail: input.requesterEmail!,
      assigneeId: input.assigneeId ?? null,
      createdById: user.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tags: [],
    };
    ticketDb.push(ticket);
    return ticket;
  },
  
  async deleteTicket(id: string) {
    await delay();
    ticketDb = ticketDb.filter((t) => t.id !== id);
  },
};
