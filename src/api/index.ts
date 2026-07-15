import { request } from './client';
import type { Organization } from '@/types/organization';
import type { Ticket } from '@/types/ticket';
import type { Permission, Role, RolePermissions, User } from '@/types/user';

export const api = {
	demoUsers: () => request<User[]>('/api/demo/users'),
	login: (userId: string) =>
		request<{ token: string; user: User; selectedOrganizationId: string }>('/api/session/login', {
			method: 'POST',
			body: JSON.stringify({ userId }),
		}),
	me: () => request<User>('/api/session/me'),
	logout: () => request<void>('/api/session/logout', { method: 'POST' }),
	permissions: () => request<RolePermissions>('/api/permissions'),
	updatePermission: (role: Role, permission: Permission, allowed: boolean) =>
		request<RolePermissions>('/api/permissions', {
			method: 'PUT',
			body: JSON.stringify({ role, permission, allowed }),
		}),
	organizations: () => request<Organization[]>('/api/organizations'),
	createOrganization: (input: Omit<Organization, 'id' | 'createdAt'>) =>
		request<Organization>('/api/organizations', { method: 'POST', body: JSON.stringify(input) }),
	updateOrganization: (id: string, input: Omit<Organization, 'id' | 'createdAt'>) =>
		request<Organization>(`/api/organizations/${id}`, { method: 'PATCH', body: JSON.stringify(input) }),
	deleteOrganization: (id: string) => request<void>(`/api/organizations/${id}`, { method: 'DELETE' }),
	staff: (organizationId: string) => request<User[]>(`/api/organizations/${organizationId}/staff`, {}, organizationId),
	createStaff: (organizationId: string, input: Pick<User, 'name' | 'email' | 'role' | 'active'>) =>
		request<User>(
			`/api/organizations/${organizationId}/staff`,
			{ method: 'POST', body: JSON.stringify(input) },
			organizationId
		),
	updateStaff: (id: string, input: Pick<User, 'name' | 'email' | 'role' | 'active'>) =>
		request<User>(`/api/staff/${id}`, { method: 'PATCH', body: JSON.stringify(input) }),
	tickets: (organizationId?: string) => request<Ticket[]>('/api/tickets', {}, organizationId),
	ticket: (id: string, organizationId?: string) => request<Ticket>(`/api/tickets/${id}`, {}, organizationId),
	saveTicket: (input: Partial<Ticket>, organizationId?: string) =>
		input.id
			? request<Ticket>(`/api/tickets/${input.id}`, { method: 'PATCH', body: JSON.stringify(input) }, organizationId)
			: request<Ticket>('/api/tickets', { method: 'POST', body: JSON.stringify(input) }, organizationId),
	deleteTicket: (id: string) => request<void>(`/api/tickets/${id}`, { method: 'DELETE' }),
	analytics: (organizationId?: string) => request<Ticket[]>('/api/analytics', {}, organizationId),
	reset: () => request<void>('/api/demo/reset', { method: 'POST' }),
};
