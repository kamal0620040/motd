import { useAuthContext, useSessionStore } from '@/store/auth';
import { BarChart3, Building2, ChevronDown, ClipboardList, KeyRound, LogOut } from 'lucide-react';
import { Link, Navigate, NavLink, Outlet, useNavigate } from 'react-router';
import { hasAccess, isPlatformUser } from '../utils/auth';
import type { Permission, User } from '@/types/user';
import { organizations, roleName, users } from '../mock/data';
import {
	Combobox,
	ComboboxCollection,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxGroup,
	ComboboxInput,
	ComboboxItem,
	ComboboxLabel,
	ComboboxList,
	ComboboxTrigger,
	ComboboxValue,
} from '@/components/ui/combobox';
import { Button } from '@/components/ui/button';
import type { Organization } from '@/types/organization';
import { formatOrgName } from '../utils/common';

const navigationList = [
	{
		to: '/app/tickets',
		label: 'Tickets',
		icon: ClipboardList,
		permission: 'tickets:view' as Permission,
	},
	{
		to: '/app/organizations',
		label: 'Organizations',
		icon: Building2,
		permission: 'organizations:view' as Permission,
	},
	{
		to: '/app/analytics',
		label: 'Analytics',
		icon: BarChart3,
		permission: 'analytics:view' as Permission,
	},
	{
		to: '/app/permissions',
		label: 'Permissions',
		icon: KeyRound,
		permission: 'permissions:manage' as Permission,
	},
];

interface GroupedUsers {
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
	const switchUser = useSessionStore((s) => s.switchUser);
	const selectOrg = useSessionStore((s) => s.selectOrganization);
	if (!user) return <Navigate to="/session" replace />;

	const groupedUsers = groupUsersByOrganization(users);
	const filteredNavigationList = navigationList.filter((x) => hasAccess(user, x.permission, matrix));
	const org = organizations.find((o) => o.id === orgId) || organizations[0];

	return (
		<div className="grid h-screen grid-cols-[245px_minmax(0,1fr)] overflow-hidden bg-slate-50">
			<aside className="flex flex-col bg-gray-800 px-3.5 py-6 text-[#d9e8f3]">
				<Link className="flex items-center gap-2.5 text-[19px] font-bold tracking-[-0.04em]" to="/app/tickets">
					FieldDesk
				</Link>
				<p className="mx-2.5 mt-9.5 mb-2.5 text-[10px] tracking-[0.12em] text-[#87a7bc] uppercase">WORKSPACE</p>
				<div className="flex items-center gap-2 rounded-sm border border-gray-600 p-2.5 text-sm">
					<Building2 size={16} />
					<span>{org.name}</span>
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
							<Combobox
								items={organizations}
								filter={null}
								onValueChange={(value) => {
									if (value) selectOrg(value.id);
								}}
								itemToStringValue={(organization) => organization.name}
								value={org}
							>
								<ComboboxTrigger
									render={
										<Button variant="outline" className="w-64 justify-between font-normal">
											<ComboboxValue>{(value: Organization) => value.name}</ComboboxValue>
											<ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
										</Button>
									}
								/>
								<ComboboxContent>
									<ComboboxList>
										{(item) => (
											<ComboboxItem key={item.id} value={item}>
												{item.name}
											</ComboboxItem>
										)}
									</ComboboxList>
								</ComboboxContent>
							</Combobox>
						)}

						<Combobox
							items={groupedUsers}
							value={user}
							onValueChange={(value) => {
								if (value) switchUser(value.id);
							}}
							itemToStringLabel={(user) => user.name}
							itemToStringValue={(user) => user.id}
						>
							<ComboboxTrigger
								render={
									<Button variant="outline" className="w-64 justify-between font-normal">
										<ComboboxValue placeholder="Select user">{(value: User) => value?.name}</ComboboxValue>
										<ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
									</Button>
								}
							/>

							<ComboboxContent>
								<ComboboxInput showTrigger={false} placeholder="Search" />
								<ComboboxEmpty>No items found.</ComboboxEmpty>
								<ComboboxList>
									{(group) => (
										<ComboboxGroup key={group.organizationId ?? 'platform'} items={group.items}>
											<ComboboxLabel>{formatOrgName(group.organizationId)}</ComboboxLabel>
											<ComboboxCollection>
												{(item: User) => (
													<ComboboxItem
														key={item.id}
														value={item}
														className="flex cursor-pointer items-center gap-2 hover:bg-accent hover:text-accent-foreground"
													>
														<img
															src={item.avatar}
															alt={item.name}
															className="w-5 h-5 rounded-full object-cover shrink-0"
														/>
														<span>{item.name}</span>
													</ComboboxItem>
												)}
											</ComboboxCollection>
										</ComboboxGroup>
									)}
								</ComboboxList>
							</ComboboxContent>
						</Combobox>
						<button
							className="icon-button"
							onClick={() => {
								switchUser('');
								navigate('/session');
							}}
							aria-label="End session"
						>
							<LogOut size={18} />
						</button>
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
