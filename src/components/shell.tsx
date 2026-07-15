import { useEffect } from 'react';
import { useAuthContext, useSessionStore } from '@/store/auth';
import { BarChart3, Building2, ClipboardList, KeyRound, LogOut } from 'lucide-react';
import { Link, Navigate, NavLink, Outlet, useNavigate } from 'react-router';
import { hasAccess, isPlatformUser } from '../utils/auth';
import { formatOrgName } from '@/utils/common';
import type { User } from '@/types/user';
import { Permissions, routes } from '@/constants';
import { roleName } from '../mocks/data';
import { api } from '@/api';
import { queryKeys } from '@/constants';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import OrganizationDropDown from './organization-dropdown';
import UserSelectionDropdown from './user-selection-dropdown';

const navigationList = [
	{
		to: routes.app.tickets,
		label: 'Tickets',
		icon: ClipboardList,
		permission: Permissions.tickets.view,
	},
	{
		to: routes.app.organizations,
		label: 'Organizations',
		icon: Building2,
		permission: Permissions.organizations.view,
	},
	{
		to: routes.app.analytics,
		label: 'Analytics',
		icon: BarChart3,
		permission: Permissions.analytics.view,
	},
	{
		to: routes.app.permissions,
		label: 'Permissions',
		icon: KeyRound,
		permission: Permissions.permissions.manage,
	},
];

export interface GroupedUsers {
	organizationId: string | null;
	items: User[];
}

function groupUsersByOrganization(userList: User[]): GroupedUsers[] {
	const groupsMap = new Map<string | null, User[]>();

	for (const user of userList) {
		const orgId = user.organizationId;

		if (!groupsMap.has(orgId)) {
			groupsMap.set(orgId, []);
		}

		groupsMap.get(orgId)!.push(user);
	}

	return Array.from(groupsMap.entries()).map(([organizationId, items]) => ({
		organizationId,
		items,
	}));
}

function Shell() {
	const { user, matrix, orgId } = useAuthContext();
	const navigate = useNavigate();
	const endSession = useSessionStore((s) => s.endSession);
	const queryClient = useQueryClient();
	const selectOrg = useSessionStore((s) => s.selectOrganization);
	const { data: users = [] } = useQuery({ queryKey: queryKeys.demoUsers(), queryFn: api.demoUsers });
	const { data: organizations = [] } = useQuery({
		queryKey: queryKeys.organizations(user?.id),
		queryFn: api.organizations,
		enabled: !!user && isPlatformUser(user),
	});

	useEffect(() => {
		if (!user || !isPlatformUser(user) || organizations.length === 0) return;
		if (!organizations.some((o) => o.id === orgId)) {
			selectOrg(organizations[0].id);
		}
	}, [organizations, orgId, user, selectOrg]);

	if (!user) return <Navigate to="/session" replace />;

	const groupedUsers = groupUsersByOrganization(users);
	const filteredNavigationList = navigationList.filter((x) => hasAccess(user, x.permission, matrix));
	const org = organizations.find((o) => o.id === orgId) ?? null;

	return (
		<div className="grid h-screen grid-cols-[245px_minmax(0,1fr)] overflow-hidden bg-slate-50">
			<aside className="flex flex-col bg-gray-800 px-3.5 py-6 text-[#d9e8f3]">
				<Link className="flex items-center gap-2.5 text-[19px] font-bold tracking-[-0.04em]" to={routes.app.tickets}>
					FieldDesk
				</Link>
				<p className="mx-2.5 mt-9.5 mb-2.5 text-[10px] tracking-[0.12em] text-[#87a7bc] uppercase">WORKSPACE</p>
				<div className="flex items-center gap-2 rounded-sm border border-gray-600 p-2.5 text-sm">
					<Building2 size={16} />
					<span>{org?.name ?? (orgId ? formatOrgName(orgId) : 'Loading workspace...')}</span>
				</div>
				<nav className="mt-6.25 grid gap-1">
					{filteredNavigationList.map((item) => {
						const Icon = item.icon;
						return (
							<NavLink
								className={({ isActive }) =>
									`flex items-center gap-3 rounded-sm p-2.5 text-sm transition-colors ${
										isActive
											? 'bg-[#1d4969] text-white font-medium'
											: 'text-[#bcd2e1] hover:bg-[#1d4969] hover:text-white'
									}`
								}
								key={item.to}
								to={item.to}
							>
								<Icon size={18} />
								{item.label}
							</NavLink>
						);
					})}
				</nav>
				<div className="mt-auto flex items-center gap-2.25 border-t border-gray-600 px-1.75 pt-3">
					<div className="grid h-8 w-8 flex-none place-items-center rounded-full bg-[#d8f3ee] text-[10px] font-extrabold">
						<img className="rounded-full" src={user.avatar} alt={user.name} />
					</div>
					<div>
						<b className="block text-xs">{user.name}</b>
						<small className="mt-0.5 block text-xs text-[#8eafc3]">{roleName[user.role]}</small>
					</div>
				</div>
			</aside>
			<main className="flex min-h-0 min-w-0 flex-col">
				<header className="flex h-20.5 shrink-0 items-center justify-end border-b border-[#e6edf2] bg-white px-9.5">
					<div className="flex gap-2.5 items-center p-2.5">
						{isPlatformUser(user) && (
							<OrganizationDropDown organizations={organizations} selectOrg={selectOrg} org={org} />
						)}
						<UserSelectionDropdown users={groupedUsers} currentUser={user} />
						<button
							className="icon-button"
							onClick={() => {
								api.logout().finally(() => endSession());
								navigate(routes.session);
							}}
							aria-label="End session"
						>
							<LogOut size={18} />
						</button>
						{isPlatformUser(user) && (
							<Button
								variant="destructive"
								size="sm"
								onClick={() => {
									if (!confirm('Reset all demo data and end the current session?')) return;
									api.reset().finally(() => {
										queryClient.clear();
										endSession();
										navigate(routes.session);
									});
								}}
							>
								Reset demo
							</Button>
						)}
					</div>
				</header>
				<div className="min-h-0 flex-1 overflow-y-auto">
					<Outlet />
				</div>
			</main>
		</div>
	);
}

export default Shell;
