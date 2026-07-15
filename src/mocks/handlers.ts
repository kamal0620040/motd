import { delay, http, HttpResponse } from 'msw';
import { readDb, resetDb, writeDb } from './db';
import {
	canAccessOrganization,
	canModifyTicket,
	canViewTicket,
	effectiveOrg,
	hasAccess,
	isPlatformUser,
} from '@/utils/auth';
import type { Organization } from '@/types/organization';
import type { Ticket } from '@/types/ticket';
import type { Permission, Role, User } from '@/types/user';

const pause = () => delay(350);
const bad = (message: string, status = 400) => HttpResponse.json({ message }, { status });

const session = (request: Request) => {
	const token = request.headers.get('authorization')?.replace('Bearer ', '');
	const database = readDb();
	const userId = token ? database.sessions[token] : undefined;
	const user = database.users.find((item) => item.id === userId);
	return { database, token, user };
};

const protectedRequest = (
	request: Request
):
	| { response: Response }
	| { database: ReturnType<typeof readDb>; token: string | undefined; user: User; orgId: string } => {
	const result = session(request);
	if (!result.user) return { response: bad('Authentication required', 401) } as const;
	return {
		database: result.database,
		token: result.token,
		user: result.user as User,
		orgId: request.headers.get('x-organization-id') ?? '',
	};
};

const orgFor = (user: User, requestedOrg: string) => effectiveOrg(user, requestedOrg);

export const handlers = [
	http.get('/api/demo/users', async () => {
		await pause();
		return HttpResponse.json(readDb().users);
	}),
	http.post('/api/session/login', async ({ request }) => {
		await pause();
		const { userId } = (await request.json()) as { userId?: string };
		const database = readDb();
		const user = database.users.find((item) => item.id === userId && item.active);
		if (!user) return bad('Active demo user not found', 404);
		const token = crypto.randomUUID();
		database.sessions[token] = user.id;
		writeDb(database);
		return HttpResponse.json({
			token,
			user,
			selectedOrganizationId: user.organizationId ?? database.organizations[0]?.id ?? '',
		});
	}),
	http.get('/api/session/me', async ({ request }) => {
		await pause();
		const result = protectedRequest(request);
		if ('response' in result) return result.response;
		return HttpResponse.json(result.user);
	}),
	http.post('/api/session/logout', async ({ request }) => {
		await pause();
		const { database, token } = session(request);
		if (token) delete database.sessions[token];
		writeDb(database);
		return new HttpResponse(null, { status: 204 });
	}),
	http.get('/api/permissions', async ({ request }) => {
		await pause();
		const result = protectedRequest(request);
		if ('response' in result) return result.response;
		return HttpResponse.json(result.database.permissions);
	}),
	http.put('/api/permissions', async ({ request }) => {
		await pause();
		const result = protectedRequest(request);
		if ('response' in result) return result.response;
		if (!hasAccess(result.user, 'permissions:manage', result.database.permissions))
			return bad('Permission denied', 403);
		const body = (await request.json()) as { role: Role; permission: Permission; allowed: boolean };
		result.database.permissions[body.role][body.permission] = body.allowed;
		writeDb(result.database);
		return HttpResponse.json(result.database.permissions);
	}),
	http.get('/api/organizations', async ({ request }) => {
		await pause();
		const result = protectedRequest(request);
		if ('response' in result) return result.response;
		if (!hasAccess(result.user, 'organizations:view', result.database.permissions))
			return bad('Permission denied', 403);
		return HttpResponse.json(result.database.organizations.filter((org) => canAccessOrganization(result.user, org.id)));
	}),
	http.post('/api/organizations', async ({ request }) => {
		await pause();
		const result = protectedRequest(request);
		if ('response' in result) return result.response;
		if (!isPlatformUser(result.user) || !hasAccess(result.user, 'organizations:manage', result.database.permissions))
			return bad('Permission denied', 403);
		const input = (await request.json()) as Omit<Organization, 'id' | 'createdAt'>;
		const slug = input.slug
			.trim()
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, '-')
			.replace(/(^-|-$)/g, '');
		if (!input.name.trim() || !slug) return bad('Name and valid workspace slug are required');
		if (result.database.organizations.some((org) => org.id === slug)) return bad('Workspace slug already exists', 409);
		const organization: Organization = { ...input, id: slug, slug, createdAt: new Date().toISOString() };
		result.database.organizations.push(organization);
		writeDb(result.database);
		return HttpResponse.json(organization, { status: 201 });
	}),
	http.patch('/api/organizations/:id', async ({ request, params }) => {
		await pause();
		const result = protectedRequest(request);
		if ('response' in result) return result.response;
		const id = String(params.id);
		const organization = result.database.organizations.find((item) => item.id === id);
		if (!organization) return bad('Organization not found', 404);
		if (
			!canAccessOrganization(result.user, id) ||
			!hasAccess(result.user, 'organizations:manage', result.database.permissions)
		)
			return bad('Permission denied', 403);
		const input = (await request.json()) as Omit<Organization, 'id' | 'createdAt'>;
		Object.assign(organization, { ...input, slug: input.slug.trim().toLowerCase() });
		writeDb(result.database);
		return HttpResponse.json(organization);
	}),
	http.delete('/api/organizations/:id', async ({ request, params }) => {
		await pause();
		const result = protectedRequest(request);
		if ('response' in result) return result.response;
		const id = String(params.id);
		if (!isPlatformUser(result.user) || !hasAccess(result.user, 'organizations:manage', result.database.permissions))
			return bad('Permission denied', 403);
		if (!result.database.organizations.some((org) => org.id === id)) return bad('Organization not found', 404);
		result.database.organizations = result.database.organizations.filter((org) => org.id !== id);
		result.database.users = result.database.users.filter((user) => user.organizationId !== id);
		result.database.tickets = result.database.tickets.filter((ticket) => ticket.organizationId !== id);
		writeDb(result.database);
		return new HttpResponse(null, { status: 204 });
	}),
	http.get('/api/organizations/:id/staff', async ({ request, params }) => {
		await pause();
		const result = protectedRequest(request);
		if ('response' in result) return result.response;
		const id = String(params.id);
		if (!canAccessOrganization(result.user, id) || !hasAccess(result.user, 'staff:view', result.database.permissions))
			return bad('Permission denied', 403);
		return HttpResponse.json(result.database.users.filter((user) => user.organizationId === id));
	}),
	http.post('/api/organizations/:id/staff', async ({ request, params }) => {
		await pause();
		const result = protectedRequest(request);
		if ('response' in result) return result.response;
		const organizationId = String(params.id);
		if (
			!canAccessOrganization(result.user, organizationId) ||
			!hasAccess(result.user, 'staff:manage', result.database.permissions)
		)
			return bad('Permission denied', 403);
		const input = (await request.json()) as Pick<User, 'name' | 'email' | 'role' | 'active'>;
		if (!input.name.trim() || !input.email.trim()) return bad('Name and email are required');
		const user: User = {
			...input,
			id: crypto.randomUUID(),
			organizationId,
			avatar: `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(input.name)}`,
		};
		result.database.users.push(user);
		writeDb(result.database);
		return HttpResponse.json(user, { status: 201 });
	}),
	http.patch('/api/staff/:id', async ({ request, params }) => {
		await pause();
		const result = protectedRequest(request);
		if ('response' in result) return result.response;
		const user = result.database.users.find((item) => item.id === String(params.id));
		if (!user) return bad('Staff member not found', 404);
		if (
			!canAccessOrganization(result.user, user.organizationId ?? '') ||
			!hasAccess(result.user, 'staff:manage', result.database.permissions)
		)
			return bad('Permission denied', 403);
		Object.assign(user, await request.json());
		writeDb(result.database);
		return HttpResponse.json(user);
	}),
	http.get('/api/tickets', async ({ request }) => {
		await pause();
		const result = protectedRequest(request);
		if ('response' in result) return result.response;
		if (!hasAccess(result.user, 'tickets:view', result.database.permissions)) return bad('Permission denied', 403);
		return HttpResponse.json(
			result.database.tickets.filter((ticket) =>
				canViewTicket(result.user, ticket, result.orgId, result.database.permissions)
			)
		);
	}),
	http.get('/api/tickets/:id', async ({ request, params }) => {
		await pause();
		const result = protectedRequest(request);
		if ('response' in result) return result.response;
		const ticket = result.database.tickets.find((item) => item.id === String(params.id));
		if (!ticket || !canViewTicket(result.user, ticket, result.orgId, result.database.permissions))
			return bad('Ticket not found', 404);
		return HttpResponse.json(ticket);
	}),
	http.post('/api/tickets', async ({ request }) => {
		await pause();
		const result = protectedRequest(request);
		if ('response' in result) return result.response;
		const organizationId = orgFor(result.user, result.orgId);
		if (!organizationId || !hasAccess(result.user, 'tickets:create', result.database.permissions))
			return bad('Permission denied', 403);
		const input = (await request.json()) as Partial<Ticket>;
		if (!input.title || !input.description || !input.requesterName || !input.requesterEmail)
			return bad('Complete all required fields');
		if (input.assigneeId && !hasAccess(result.user, 'tickets:assign', result.database.permissions))
			return bad('Permission denied', 403);
		if (
			input.assigneeId &&
			!result.database.users.some(
				(user) => user.id === input.assigneeId && user.organizationId === organizationId && user.active
			)
		)
			return bad('Assignee must be active staff in this organization');
		const assigneeId =
			input.assigneeId ??
			(!hasAccess(result.user, 'tickets:view_all_in_org', result.database.permissions) ? result.user.id : null);
		const ticket: Ticket = {
			id: crypto.randomUUID(),
			number: Math.max(0, ...result.database.tickets.map((item) => item.number)) + 1,
			organizationId,
			title: input.title,
			description: input.description,
			requesterName: input.requesterName,
			requesterEmail: input.requesterEmail,
			priority: input.priority ?? 'medium',
			status: input.status ?? 'new',
			assigneeId,
			createdById: result.user.id,
			createdAt: new Date().toISOString(),
			updatedAt: new Date().toISOString(),
			tags: [],
		};
		result.database.tickets.push(ticket);
		writeDb(result.database);
		return HttpResponse.json(ticket, { status: 201 });
	}),
	http.patch('/api/tickets/:id', async ({ request, params }) => {
		await pause();
		const result = protectedRequest(request);
		if ('response' in result) return result.response;
		const ticket = result.database.tickets.find((item) => item.id === String(params.id));
		if (!ticket || !canViewTicket(result.user, ticket, result.orgId, result.database.permissions))
			return bad('Ticket not found', 404);
		const input = (await request.json()) as Partial<Ticket>;
		const action =
			Object.prototype.hasOwnProperty.call(input, 'assigneeId') && input.assigneeId !== ticket.assigneeId
				? 'assign'
				: 'edit';
		if (!canModifyTicket(result.user, ticket, action, result.database.permissions))
			return bad('Permission denied', 403);
		if (
			input.assigneeId &&
			!result.database.users.some(
				(user) => user.id === input.assigneeId && user.organizationId === ticket.organizationId && user.active
			)
		)
			return bad('Assignee must be active staff in this organization');
		Object.assign(ticket, input, { organizationId: ticket.organizationId, updatedAt: new Date().toISOString() });
		writeDb(result.database);
		return HttpResponse.json(ticket);
	}),
	http.delete('/api/tickets/:id', async ({ request, params }) => {
		await pause();
		const result = protectedRequest(request);

		if ('response' in result) return result.response;
		const ticket = result.database.tickets.find((item) => item.id === String(params.id));

		if (!ticket || !canModifyTicket(result.user, ticket, 'delete', result.database.permissions))
			return bad('Ticket not found', 404);

		result.database.tickets = result.database.tickets.filter((item) => item.id !== ticket.id);
		writeDb(result.database);
		return new HttpResponse(null, { status: 204 });
	}),
	http.get('/api/analytics', async ({ request }) => {
		await pause();
		const result = protectedRequest(request);
		if ('response' in result) return result.response;
		if (!hasAccess(result.user, 'analytics:view', result.database.permissions)) return bad('Permission denied', 403);
		return HttpResponse.json(
			result.database.tickets.filter((ticket) =>
				canViewTicket(result.user, ticket, result.orgId, result.database.permissions)
			)
		);
	}),
	http.post('/api/demo/reset', async ({ request }) => {
		await pause();
		const result = protectedRequest(request);
		if ('response' in result) return result.response;
		if (!isPlatformUser(result.user)) return bad('Permission denied', 403);
		resetDb();
		return new HttpResponse(null, { status: 204 });
	}),
];
