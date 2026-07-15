import type { Organization } from '@/types/organization';
import type { Ticket } from '@/types/ticket';
import type { Role, RolePermissions, User } from '@/types/user';
import { ALL_PERMISSIONS, Permissions, permissionLabels, type Permission } from '@/constants/permissions';

export { permissionLabels };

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

const grant = (allowed: Permission[]) =>
	Object.fromEntries(ALL_PERMISSIONS.map((p) => [p, allowed.includes(p)])) as Record<Permission, boolean>;

export const defaultPermissions: RolePermissions = {
	super_admin: grant(ALL_PERMISSIONS),
	auditor: grant([
		Permissions.tickets.view,
		Permissions.tickets.viewAllInOrg,
		Permissions.staff.view,
		Permissions.organizations.view,
		Permissions.analytics.view,
	]),
	org_admin: grant([
		Permissions.tickets.view,
		Permissions.tickets.viewAllInOrg,
		Permissions.tickets.create,
		Permissions.tickets.edit,
		Permissions.tickets.assign,
		Permissions.tickets.delete,
		Permissions.staff.view,
		Permissions.staff.manage,
		Permissions.organizations.view,
		Permissions.analytics.view,
	]),
	team_lead: grant([
		Permissions.tickets.view,
		Permissions.tickets.viewAllInOrg,
		Permissions.tickets.create,
		Permissions.tickets.edit,
		Permissions.tickets.assign,
		Permissions.staff.view,
		Permissions.organizations.view,
		Permissions.analytics.view,
	]),
	agent: grant([Permissions.tickets.view, Permissions.tickets.create, Permissions.tickets.edit]),
};

const specs = [
	['himal-tech', 'Employee portal login issue', 'urgent', 'open', 'u-n-agent'],
	['himal-tech', 'Export monthly attendance report', 'high', 'pending', 'u-n-agent2'],
	['himal-tech', 'New employee account request', 'medium', 'new', null],
	['himal-tech', 'Update company billing address', 'low', 'resolved', 'u-n-agent'],
	['himal-tech', 'VPN connection fails outside office', 'high', 'open', 'u-n-agent2'],
	['himal-tech', 'Dashboard analytics loading slowly', 'medium', 'closed', 'u-n-agent'],

	['everest-digital', 'Delivery rider app crashes', 'urgent', 'open', 'u-r-agent'],
	['everest-digital', 'Update SMS notification template', 'low', 'resolved', 'u-r-agent2'],
	['everest-digital', 'Customer cannot track shipment', 'high', 'pending', 'u-r-agent'],
	['everest-digital', 'Bulk shipment upload', 'medium', 'new', null],
	['everest-digital', 'Duplicate invoice generated', 'high', 'open', 'u-r-agent2'],
	['everest-digital', 'Change delivery destination', 'low', 'closed', 'u-r-agent'],

	['ktm-innovations', 'POS system not syncing', 'urgent', 'open', 'u-a-agent'],
	['ktm-innovations', 'New branch setup request', 'high', 'pending', 'u-a-agent'],
	['ktm-innovations', 'Update receipt logo', 'low', 'resolved', null],
	['ktm-innovations', 'Inventory stock mismatch', 'medium', 'new', 'u-a-agent'],
	['ktm-innovations', 'Loyalty points balance inquiry', 'medium', 'closed', 'u-a-agent'],
	['ktm-innovations', 'Office tablet is offline', 'high', 'open', null],
] as const;

export const tickets: Ticket[] = specs.map(([organizationId, title, priority, status, assigneeId], i) => ({
	id: `t-${i + 1}`,
	organizationId,
	number: 1042 + i,
	title,
	priority,
	status,
	assigneeId,
	description: `A detailed support request regarding ${title.toLowerCase()}. The support team is investigating and will provide an update shortly.`,
	requesterName: ['Ram Neupane', 'Aashish Dhakal', 'Reshma Koirala'][i % 3],
	requesterEmail: `requester${i + 1}@example.com`,
	createdById: 'u-super',
	createdAt: new Date(Date.now() - (i + 2) * 86400000).toISOString(),
	updatedAt: new Date(Date.now() - i * 7200000).toISOString(),
	tags: i % 2 ? ['product'] : ['priority', 'support'],
}));
