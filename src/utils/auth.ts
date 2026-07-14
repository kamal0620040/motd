import type { Ticket } from '@/types/ticket';
import type { Permission, RolePermissions, User } from '@/types/user';

export const isPlatformUser = (user: User) => user.organizationId === null;

export const hasAccess = (user: User, permission: Permission, matrix: RolePermissions) => matrix[user.role][permission];

export const effectiveOrg = (user: User, selectedOrganizationId: string) =>
	user.organizationId ?? selectedOrganizationId;

export const canAccessOrganization = (user: User, orgId: string) =>
	isPlatformUser(user) || user.organizationId === orgId;

export const canViewTicket = (user: User, ticket: Ticket, orgId: string, matrix: RolePermissions) =>
	canAccessOrganization(user, ticket.organizationId) &&
	ticket.organizationId === effectiveOrg(user, orgId) &&
	hasAccess(user, 'tickets:view', matrix) &&
	(hasAccess(user, 'tickets:view_all_in_org', matrix) || ticket.assigneeId === user.id);

export const canModifyTicket = (
	user: User,
	ticket: Ticket,
	action: 'edit' | 'assign' | 'delete',
	matrix: RolePermissions
) =>
	hasAccess(user, `tickets:${action}` as Permission, matrix) &&
	(action !== 'edit' || hasAccess(user, 'tickets:view_all_in_org', matrix) || ticket.assigneeId === user.id);
