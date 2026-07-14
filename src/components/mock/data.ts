import type { Organization } from '@/types/organization';
import type { Permission, Role, RolePermissions, User } from '@/types/user';

export const organizations: Organization[] = [
	{
		id: 'himal-tech',
		name: 'Himal Tech',
		slug: 'himal-tech',
		plan: 'enterprise',
		createdAt: '2024-01-08',
	},
	{
		id: 'everest-digital',
		name: 'Everest Digital',
		slug: 'everest-digital',
		plan: 'growth',
		createdAt: '2024-03-19',
	},
	{
		id: 'ktm-innovations',
		name: 'KTM Innovations',
		slug: 'ktm-innovations',
		plan: 'growth',
		createdAt: '2024-05-22',
	},
];

export const roleName: Record<Role, string> = {
	super_admin: 'Super Admin',
	auditor: 'Auditor',
	org_admin: 'Organization Admin',
	team_lead: 'Team Lead',
	agent: 'Agent',
};

export const users: User[] = [
	{
		id: 'u-super',
		organizationId: null,
		name: 'Sagar Shrestha',
		email: 'sagar@fielddesk.dev',
		avatar: 'https://randomuser.me/api/portraits/men/11.jpg',
		role: 'super_admin',
		active: true,
	},
	{
		id: 'u-auditor',
		organizationId: null,
		name: 'Anisha Karki',
		email: 'anisha@fielddesk.dev',
		avatar: 'https://randomuser.me/api/portraits/women/21.jpg',
		role: 'auditor',
		active: true,
	},
	{
		id: 'u-n-admin',
		organizationId: 'himal-tech',
		name: 'Ramesh Adhikari',
		email: 'ramesh@himaltech.com.np',
		avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
		role: 'org_admin',
		active: true,
	},
	{
		id: 'u-n-lead',
		organizationId: 'himal-tech',
		name: 'Bikash Thapa',
		email: 'bikash@himaltech.com.np',
		avatar: 'https://randomuser.me/api/portraits/men/41.jpg',
		role: 'team_lead',
		active: true,
	},
	{
		id: 'u-n-agent',
		organizationId: 'himal-tech',
		name: 'Support Bot Alpha',
		email: 'alpha@himaltech.com.np',
		avatar: 'https://api.dicebear.com/9.x/bottts/svg?seed=Alpha',
		role: 'agent',
		active: true,
	},
	{
		id: 'u-n-agent2',
		organizationId: 'himal-tech',
		name: 'Support Bot Beta',
		email: 'beta@himaltech.com.np',
		avatar: 'https://api.dicebear.com/9.x/bottts/svg?seed=Beta',
		role: 'agent',
		active: true,
	},
	{
		id: 'u-r-lead',
		organizationId: 'everest-digital',
		name: 'Prakash Bhandari',
		email: 'prakash@everestdigital.com.np',
		avatar: 'https://randomuser.me/api/portraits/men/61.jpg',
		role: 'team_lead',
		active: true,
	},
	{
		id: 'u-r-agent',
		organizationId: 'everest-digital',
		name: 'Support Bot Gamma',
		email: 'gamma@everestdigital.com.np',
		avatar: 'https://api.dicebear.com/9.x/bottts/svg?seed=Gamma',
		role: 'agent',
		active: true,
	},
	{
		id: 'u-r-agent2',
		organizationId: 'everest-digital',
		name: 'Support Bot Delta',
		email: 'delta@everestdigital.com.np',
		avatar: 'https://api.dicebear.com/9.x/bottts/svg?seed=Delta',
		role: 'agent',
		active: true,
	},
	{
		id: 'u-a-admin',
		organizationId: 'ktm-innovations',
		name: 'Kabita Bhattarai',
		email: 'kabita@ktminnovations.com.np',
		avatar: 'https://randomuser.me/api/portraits/women/81.jpg',
		role: 'org_admin',
		active: true,
	},
	{
		id: 'u-a-agent',
		organizationId: 'ktm-innovations',
		name: 'Support Bot Sigma',
		email: 'sigma@ktminnovations.com.np',
		avatar: 'https://api.dicebear.com/9.x/bottts/svg?seed=Sigma',
		role: 'agent',
		active: true,
	},
];

const permissions: Permission[] = [
	'tickets:view',
	'tickets:view_all_in_org',
	'tickets:create',
	'tickets:edit',
	'tickets:assign',
	'tickets:delete',
	'staff:view',
	'staff:manage',
	'organizations:view',
	'organizations:manage',
	'analytics:view',
	'permissions:manage',
];

const grant = (allowed: Permission[]) =>
	Object.fromEntries(permissions.map((p) => [p, allowed.includes(p)])) as Record<Permission, boolean>;

export const defaultPermissions: RolePermissions = {
	super_admin: grant(permissions),
	auditor: grant(['tickets:view', 'tickets:view_all_in_org', 'staff:view', 'organizations:view', 'analytics:view']),
	org_admin: grant([
		'tickets:view',
		'tickets:view_all_in_org',
		'tickets:create',
		'tickets:edit',
		'tickets:assign',
		'tickets:delete',
		'staff:view',
		'staff:manage',
		'organizations:view',
		'analytics:view',
	]),
	team_lead: grant([
		'tickets:view',
		'tickets:view_all_in_org',
		'tickets:create',
		'tickets:edit',
		'tickets:assign',
		'staff:view',
		'organizations:view',
		'analytics:view',
	]),
	agent: grant(['tickets:view', 'tickets:create', 'tickets:edit']),
};
