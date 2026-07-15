export const routeSegments = {
	tickets: 'tickets',
	ticketsNew: 'tickets/new',
	ticket: 'tickets/:id',
	ticketEdit: 'tickets/:id/edit',
	organizations: 'organizations',
	organization: 'organizations/:id',
	analytics: 'analytics',
	permissions: 'permissions',
} as const;

export const routes = {
	session: '/session',
	app: {
		root: '/app',
		tickets: '/app/tickets',
		ticketsNew: '/app/tickets/new',
		ticket: (id: string) => `/app/tickets/${id}`,
		ticketEdit: (id: string) => `/app/tickets/${id}/edit`,
		organizations: '/app/organizations',
		organization: (id: string) => `/app/organizations/${id}`,
		analytics: '/app/analytics',
		permissions: '/app/permissions',
	},
} as const;
