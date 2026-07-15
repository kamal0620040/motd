type PermissionLeaf<T> = T extends string ? T : PermissionLeaf<T[keyof T]>;

export const Permissions = {
	tickets: {
		view: 'tickets:view',
		viewAllInOrg: 'tickets:view_all_in_org',
		create: 'tickets:create',
		edit: 'tickets:edit',
		assign: 'tickets:assign',
		delete: 'tickets:delete',
	},
	staff: {
		view: 'staff:view',
		manage: 'staff:manage',
	},
	organizations: {
		view: 'organizations:view',
		manage: 'organizations:manage',
	},
	analytics: {
		view: 'analytics:view',
	},
	permissions: {
		manage: 'permissions:manage',
	},
} as const;

export type Permission = PermissionLeaf<typeof Permissions>;

export const ALL_PERMISSIONS: Permission[] = [
	Permissions.tickets.view,
	Permissions.tickets.viewAllInOrg,
	Permissions.tickets.create,
	Permissions.tickets.edit,
	Permissions.tickets.assign,
	Permissions.tickets.delete,
	Permissions.staff.view,
	Permissions.staff.manage,
	Permissions.organizations.view,
	Permissions.organizations.manage,
	Permissions.analytics.view,
	Permissions.permissions.manage,
];

export const permissionLabels: Record<Permission, string> = {
	[Permissions.tickets.view]: 'View tickets',
	[Permissions.tickets.viewAllInOrg]: 'View all organization tickets',
	[Permissions.tickets.create]: 'Create tickets',
	[Permissions.tickets.edit]: 'Edit tickets',
	[Permissions.tickets.assign]: 'Assign tickets',
	[Permissions.tickets.delete]: 'Delete tickets',
	[Permissions.staff.view]: 'View staff',
	[Permissions.staff.manage]: 'Manage staff',
	[Permissions.organizations.view]: 'View organizations',
	[Permissions.organizations.manage]: 'Manage organizations',
	[Permissions.analytics.view]: 'View analytics',
	[Permissions.permissions.manage]: 'Manage permissions',
};

export const ticketActionPermissions = {
	edit: Permissions.tickets.edit,
	assign: Permissions.tickets.assign,
	delete: Permissions.tickets.delete,
} as const;

export type TicketAction = keyof typeof ticketActionPermissions;
