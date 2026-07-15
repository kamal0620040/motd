import { useState } from 'react';
import Loading from '@/components/loading';
import Restricted from '@/components/restricted';
import StatCard from '@/components/stat-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { api } from '@/api';
import { roleName } from '@/mocks/data';
import { useAuthContext, useSessionStore } from '@/store/auth';
import type { Role, User } from '@/types/user';
import type { Organization } from '@/types/organization';
import { canManageOrganization, canManageStaff, canViewOrganization, canViewStaff } from '@/utils/auth';
import { queryKeys, routes } from '@/constants';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Building2, ChevronRight, ClipboardList, Pencil, UserPlus, Users } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';

type StaffDraft = Pick<User, 'name' | 'email' | 'role' | 'active'> & { id?: string };
type OrganizationDraft = Pick<Organization, 'name' | 'slug' | 'plan'>;

const staffRoles: Role[] = ['org_admin', 'team_lead', 'agent'];
const blankStaffDraft: StaffDraft = {
	name: '',
	email: '',
	role: 'agent',
	active: true,
};

function OrganizationDetail() {
	const { id = '' } = useParams();
	const { user, matrix } = useAuthContext();
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const { data: organizations = [] } = useQuery({
		queryKey: queryKeys.organizations(user?.id),
		queryFn: api.organizations,
		enabled: !!user,
	});
	const [draft, setDraft] = useState<StaffDraft | null>(null);
	const [organizationDraft, setOrganizationDraft] = useState<OrganizationDraft | null>(null);
	const canViewCurrentOrganization = !!user && canViewOrganization(user, id, matrix);
	const canViewCurrentStaff = !!user && canViewStaff(user, id, matrix);
	const canManageCurrentOrganization = !!user && canManageOrganization(user, id, matrix);
	const canManageCurrentStaff = !!user && canManageStaff(user, id, matrix);

	const { data: staff = [], isLoading: isStaffLoading } = useQuery({
		queryKey: queryKeys.staff(id),
		queryFn: () => api.staff(id),
		enabled: canViewCurrentStaff,
	});
	const { data: tickets = [], isLoading: isTicketsLoading } = useQuery({
		queryKey: queryKeys.organizationTickets(id),
		queryFn: () => api.tickets(id),
		enabled: canViewCurrentOrganization,
	});
	const saveStaff = useMutation({
		mutationFn: (staffDraft: StaffDraft) => {
			const input = {
				name: staffDraft.name.trim(),
				email: staffDraft.email.trim(),
				role: staffDraft.role,
				active: staffDraft.active,
			};
			return staffDraft.id ? api.updateStaff(staffDraft.id, input) : api.createStaff(id, input);
		},
		onSuccess: (_, staffDraft) => {
			queryClient.invalidateQueries({ queryKey: queryKeys.staff(id) });
			setDraft(null);
			toast.success(staffDraft.id ? 'Staff member updated' : 'Staff member added');
		},
		onError: () => toast.error('Unable to save staff member'),
	});
	const saveOrganization = useMutation({
		mutationFn: (input: OrganizationDraft) => api.updateOrganization(id, input),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: queryKeys.organizations() });
			setOrganizationDraft(null);
			toast.success('Organization updated');
		},
		onError: (error: Error) => toast.error(error.message),
	});
	const deleteOrganization = useMutation({
		mutationFn: () => api.deleteOrganization(id),
		onSuccess: async () => {
			const { selectedOrganizationId, selectOrganization } = useSessionStore.getState();
			const deletedOrgId = id;

			await Promise.all([
				queryClient.invalidateQueries({ queryKey: queryKeys.organizations() }),
				queryClient.invalidateQueries({ queryKey: queryKeys.demoUsers() }),
				queryClient.invalidateQueries({ queryKey: queryKeys.tickets() }),
				queryClient.invalidateQueries({ queryKey: queryKeys.analytics() }),
			]);

			if (selectedOrganizationId === deletedOrgId && user) {
				const remainingOrgs = await queryClient.fetchQuery({
					queryKey: queryKeys.organizations(user.id),
					queryFn: api.organizations,
				});
				selectOrganization(remainingOrgs[0]?.id ?? '');
			}

			toast.success('Organization deleted');
			navigate(routes.app.organizations);
		},
		onError: (error: Error) => toast.error(error.message),
	});

	if (!canViewCurrentOrganization) return <Restricted />;

	const org = organizations.find((organization) => organization.id === id);
	if (!org) return <Restricted />;

	const activeStaff = staff.filter((member) => member.active).length;
	const openTickets = tickets.filter((ticket) => ['new', 'open', 'pending'].includes(ticket.status)).length;
	const isLoading = isStaffLoading || isTicketsLoading;

	const updateDraft = <Key extends keyof StaffDraft>(key: Key, value: StaffDraft[Key]) => {
		setDraft((current) => (current ? { ...current, [key]: value } : current));
	};

	return (
		<section className="mx-auto max-w-7xl p-10">
			<div className="mb-4.5 flex items-center gap-1.25 text-xs text-muted-foreground">
				<Link className="transition-colors hover:text-primary" to={routes.app.organizations}>
					Organizations
				</Link>
				<ChevronRight size={14} />
				{org.name}
			</div>

			<div className="mb-7 flex items-start justify-between gap-6">
				<div>
					<h2 className="mb-1.5 text-[25px] font-bold tracking-[-0.04em] text-foreground">{org.name}</h2>
					<p className="text-md font-medium text-muted-foreground">
						{org.plan} plan · Member since {new Date(org.createdAt).getFullYear()}
					</p>
				</div>
				<Badge className="bg-primary/10 px-2.5 py-1 text-xs capitalize text-primary hover:bg-primary/10">
					{org.plan} plan
				</Badge>
			</div>
			{canManageCurrentOrganization && (
				<div className="mb-7 flex gap-2">
					<Button
						variant="outline"
						onClick={() => setOrganizationDraft({ name: org.name, slug: org.slug, plan: org.plan })}
					>
						Edit organization
					</Button>
					<Button
						variant="destructive"
						onClick={() => {
							if (confirm(`Delete ${org.name} and all of its staff and tickets?`)) deleteOrganization.mutate();
						}}
						disabled={deleteOrganization.isPending}
					>
						Delete organization
					</Button>
				</div>
			)}

			<div className="mb-7 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
				<StatCard label="Active staff" value={String(activeStaff)} icon={Users} />
				<StatCard label="Open tickets" value={String(openTickets)} icon={ClipboardList} />
				<StatCard label="Plan" value={org.plan} icon={Building2} />
			</div>

			{canViewCurrentStaff && (
				<>
					<div className="mb-3 flex items-center justify-between gap-4">
						<div>
							<h3 className="text-base font-semibold text-foreground">Staff directory</h3>
							<p className="mt-1 text-sm text-muted-foreground">{staff.length} members in this organization</p>
						</div>
						{canManageCurrentStaff && (
							<Button onClick={() => setDraft({ ...blankStaffDraft })}>
								<UserPlus size={16} />
								Add staff
							</Button>
						)}
					</div>

					{isLoading ? (
						<Loading />
					) : (
						<div className="overflow-auto rounded-xl border bg-card">
							<table className="w-full border-collapse text-left text-[13px]">
								<thead>
									<tr>
										<th className="bg-muted px-4 py-3 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
											Name
										</th>
										<th className="bg-muted px-4 py-3 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
											Role
										</th>
										<th className="bg-muted px-4 py-3 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
											Email
										</th>
										<th className="bg-muted px-4 py-3 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
											Status
										</th>
										{canManageCurrentStaff && (
											<th className="bg-muted px-4 py-3 text-right text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
												Actions
											</th>
										)}
									</tr>
								</thead>
								<tbody>
									{staff.map((member) => (
										<tr key={member.id} className="transition-colors hover:bg-muted/50">
											<td className="border-t px-4 py-3.75">
												<div className="flex items-center gap-2.25 text-foreground">
													<img className="h-8 w-8 rounded-full object-cover" src={member.avatar} alt={member.name} />
													<b>{member.name}</b>
												</div>
											</td>
											<td className="border-t px-4 py-3.75 text-muted-foreground">{roleName[member.role]}</td>
											<td className="border-t px-4 py-3.75 text-muted-foreground">{member.email}</td>
											<td className="border-t px-4 py-3.75">
												<span className={member.active ? 'font-semibold text-green-600' : 'text-muted-foreground'}>
													{member.active ? 'Active' : 'Inactive'}
												</span>
											</td>
											{canManageCurrentStaff && (
												<td className="border-t px-4 py-3.75 text-right">
													<Button
														variant="ghost"
														size="sm"
														onClick={() =>
															setDraft({
																id: member.id,
																name: member.name,
																email: member.email,
																role: member.role,
																active: member.active,
															})
														}
													>
														<Pencil size={14} /> Edit
													</Button>
												</td>
											)}
										</tr>
									))}
									{!staff.length && (
										<tr>
											<td
												className="border-t px-4 py-8 text-center text-muted-foreground"
												colSpan={canManageCurrentStaff ? 5 : 4}
											>
												No staff members found for this organization.
											</td>
										</tr>
									)}
								</tbody>
							</table>
						</div>
					)}
				</>
			)}

			{draft && (
				<div
					className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"
					role="dialog"
					aria-modal="true"
					aria-labelledby="staff-form-title"
				>
					<form
						className="w-full max-w-md rounded-xl border bg-card p-6 shadow-xl"
						onSubmit={(event) => {
							event.preventDefault();
							saveStaff.mutate(draft);
						}}
					>
						<h3 id="staff-form-title" className="text-lg font-semibold text-foreground">
							{draft.id ? 'Edit staff member' : 'Add staff member'}
						</h3>
						<p className="mt-1 text-sm text-muted-foreground">Manage access for {org.name}.</p>
						<div className="mt-5 grid gap-4">
							<label className="grid gap-1.5 text-sm font-medium text-foreground">
								Name
								<Input required value={draft.name} onChange={(event) => updateDraft('name', event.target.value)} />
							</label>
							<label className="grid gap-1.5 text-sm font-medium text-foreground">
								Email
								<Input
									required
									type="email"
									value={draft.email}
									onChange={(event) => updateDraft('email', event.target.value)}
								/>
							</label>
							<label className="grid gap-1.5 text-sm font-medium text-foreground">
								Role
								<select
									className="h-9 rounded-md border border-input bg-background px-2.5 text-sm"
									value={draft.role}
									onChange={(event) => updateDraft('role', event.target.value as Role)}
								>
									{staffRoles.map((role) => (
										<option key={role} value={role}>
											{roleName[role]}
										</option>
									))}
								</select>
							</label>
							<label className="flex items-center gap-2 text-sm text-foreground">
								<input
									type="checkbox"
									checked={draft.active}
									onChange={(event) => updateDraft('active', event.target.checked)}
								/>
								Active staff member
							</label>
						</div>
						<div className="mt-6 flex justify-end gap-2">
							<Button type="button" variant="outline" onClick={() => setDraft(null)}>
								Cancel
							</Button>
							<Button type="submit" disabled={saveStaff.isPending}>
								{saveStaff.isPending ? 'Saving...' : 'Save staff member'}
							</Button>
						</div>
					</form>
				</div>
			)}
			{organizationDraft && (
				<div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" role="dialog" aria-modal="true">
					<form
						className="w-full max-w-md rounded-xl border bg-card p-6 shadow-xl"
						onSubmit={(event) => {
							event.preventDefault();
							saveOrganization.mutate(organizationDraft);
						}}
					>
						<h3 className="text-lg font-semibold">Edit organization</h3>
						<div className="mt-5 grid gap-4">
							<label className="grid gap-1.5 text-sm font-medium">
								Name
								<Input
									required
									value={organizationDraft.name}
									onChange={(event) => setOrganizationDraft({ ...organizationDraft, name: event.target.value })}
								/>
							</label>
							<label className="grid gap-1.5 text-sm font-medium">
								Workspace slug
								<Input
									required
									value={organizationDraft.slug}
									onChange={(event) => setOrganizationDraft({ ...organizationDraft, slug: event.target.value })}
								/>
							</label>
							<label className="grid gap-1.5 text-sm font-medium">
								Plan
								<select
									className="h-9 rounded-md border border-input bg-background px-2.5 text-sm"
									value={organizationDraft.plan}
									onChange={(event) =>
										setOrganizationDraft({ ...organizationDraft, plan: event.target.value as Organization['plan'] })
									}
								>
									{(['starter', 'growth', 'enterprise'] as const).map((plan) => (
										<option key={plan}>{plan}</option>
									))}
								</select>
							</label>
						</div>
						<div className="mt-6 flex justify-end gap-2">
							<Button type="button" variant="outline" onClick={() => setOrganizationDraft(null)}>
								Cancel
							</Button>
							<Button type="submit" disabled={saveOrganization.isPending}>
								{saveOrganization.isPending ? 'Saving...' : 'Save organization'}
							</Button>
						</div>
					</form>
				</div>
			)}
		</section>
	);
}

export default OrganizationDetail;
