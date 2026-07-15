import type { Ticket } from '@/types/ticket';
import type { Permission, RolePermissions, User } from '@/types/user';
import { Permissions, ticketActionPermissions, type TicketAction } from '@/constants/permissions';

export const isPlatformUser = (user: User) => user.organizationId === null;

export const hasAccess = (user: User, permission: Permission, matrix: RolePermissions) => matrix[user.role][permission];

export const effectiveOrg = (user: User, selectedOrganizationId: string) =>
	user.organizationId ?? selectedOrganizationId;

export const canAccessOrganization = (user: User, orgId: string) =>
	isPlatformUser(user) || user.organizationId === orgId;

export const canViewOrganization = (user: User, orgId: string, matrix: RolePermissions) =>
	canAccessOrganization(user, orgId) && hasAccess(user, Permissions.organizations.view, matrix);

export const canManageOrganization = (user: User, orgId: string, matrix: RolePermissions) =>
	canAccessOrganization(user, orgId) && hasAccess(user, Permissions.organizations.manage, matrix);

export const canViewStaff = (user: User, orgId: string, matrix: RolePermissions) =>
	canAccessOrganization(user, orgId) && hasAccess(user, Permissions.staff.view, matrix);

export const canManageStaff = (user: User, orgId: string, matrix: RolePermissions) =>
	canAccessOrganization(user, orgId) && hasAccess(user, Permissions.staff.manage, matrix);

export const canViewTicket = (user: User, ticket: Ticket, orgId: string, matrix: RolePermissions) =>
	canAccessOrganization(user, ticket.organizationId) &&
	ticket.organizationId === effectiveOrg(user, orgId) &&
	hasAccess(user, Permissions.tickets.view, matrix) &&
	(hasAccess(user, Permissions.tickets.viewAllInOrg, matrix) || ticket.assigneeId === user.id);

export const canModifyTicket = (user: User, ticket: Ticket, action: TicketAction, matrix: RolePermissions) =>
	hasAccess(user, ticketActionPermissions[action], matrix) &&
	(action !== 'edit' || hasAccess(user, Permissions.tickets.viewAllInOrg, matrix) || ticket.assigneeId === user.id);
