export const queryKeys = {
	demoUsers: () => ['demo-users'] as const,
	organizations: (userId?: string) => (userId ? (['organizations', userId] as const) : (['organizations'] as const)),
	tickets: (userId?: string, orgId?: string, permissionVersion?: number) =>
		['tickets', userId, orgId, permissionVersion] as const,
	ticket: (id: string, userId?: string, orgId?: string, permissionVersion?: number) =>
		['ticket', id, userId, orgId, permissionVersion] as const,
	staff: (orgId: string) => ['staff', orgId] as const,
	organizationTickets: (orgId: string) => ['organization-tickets', orgId] as const,
	analytics: (userId?: string, orgId?: string) => ['analytics', userId, orgId] as const,
	permissions: () => ['permissions'] as const,
} as const;
