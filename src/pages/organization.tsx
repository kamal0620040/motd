import { useState } from 'react';
import Loading from '@/components/loading';
import Restricted from '@/components/restricted';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { api } from '@/api';
import { useAuthContext } from '@/store/auth';
import type { Organization } from '@/types/organization';
import { hasAccess, isPlatformUser } from '@/utils/auth';
import { Permissions, queryKeys, routes } from '@/constants';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Building2, ChevronRight, Plus } from 'lucide-react';
import { Link } from 'react-router';
import { toast } from 'sonner';

type OrganizationDraft = Pick<Organization, 'name' | 'slug' | 'plan'>;
const blankDraft: OrganizationDraft = { name: '', slug: '', plan: 'starter' };

function Organizations() {
	const { user, matrix } = useAuthContext();
	const queryClient = useQueryClient();
	const { data: users = [] } = useQuery({ queryKey: queryKeys.demoUsers(), queryFn: api.demoUsers });
	const [draft, setDraft] = useState<OrganizationDraft | null>(null);
	const canManage = !!user && isPlatformUser(user) && hasAccess(user, Permissions.organizations.manage, matrix);

	const { data = [], isLoading } = useQuery({
		queryKey: queryKeys.organizations(user?.id),
		queryFn: api.organizations,
		enabled: !!user,
	});
	const createOrganization = useMutation({
		mutationFn: (organization: OrganizationDraft) => api.createOrganization(organization),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: queryKeys.organizations() });
			setDraft(null);
			toast.success('Organization created');
		},
		onError: (error: Error) => toast.error(error.message),
	});

	if (!user || !hasAccess(user, Permissions.organizations.view, matrix)) return <Restricted />;
	if (isLoading) return <Loading />;

	return (
		<section className="mx-auto max-w-7xl p-10">
			<div className="mb-7 flex items-start justify-between gap-6">
				<div>
					<h2 className="mb-1.5 text-[25px] font-bold tracking-[-0.04em] text-foreground">Organizations</h2>
					<p className="text-sm text-muted-foreground">Organizations available within your access scope.</p>
				</div>
				{canManage && (
					<Button onClick={() => setDraft({ ...blankDraft })}>
						<Plus size={16} />
						Add organization
					</Button>
				)}
			</div>
			<div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
				{data.map((org) => (
					<Link
						to={routes.app.organization(org.id)}
						className="block rounded-xl border bg-card p-5 transition-all hover:border-muted-foreground/30 hover:shadow-lg"
						key={org.id}
					>
						<div className="flex h-10.5 w-10.5 items-center justify-center rounded-lg bg-primary/10 text-primary">
							<Building2 size={22} />
						</div>
						<span className="float-right -mt-9">
							<Badge className="bg-gray-200 text-[10px] capitalize text-gray-700">{org.plan}</Badge>
						</span>
						<h3 className="mb-1 mt-5 text-lg font-semibold text-foreground">{org.name}</h3>
						<p className="mb-5 text-sm text-muted-foreground">
							{users.filter((member) => member.organizationId === org.id).length} staff members
						</p>
						<span className="flex items-center gap-0.5 text-xs font-medium text-primary">
							View organization <ChevronRight size={15} />
						</span>
					</Link>
				))}
			</div>

			{draft && (
				<div
					className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"
					role="dialog"
					aria-modal="true"
					aria-labelledby="organization-form-title"
				>
					<form
						className="w-full max-w-md rounded-xl border bg-card p-6 shadow-xl"
						onSubmit={(event) => {
							event.preventDefault();
							createOrganization.mutate(draft);
						}}
					>
						<h3 id="organization-form-title" className="text-lg font-semibold">
							Add organization
						</h3>
						<div className="mt-5 grid gap-4">
							<label className="grid gap-1.5 text-sm font-medium">
								Name
								<Input
									required
									value={draft.name}
									onChange={(event) => setDraft({ ...draft, name: event.target.value })}
								/>
							</label>
							<label className="grid gap-1.5 text-sm font-medium">
								Workspace slug
								<Input
									required
									value={draft.slug}
									onChange={(event) => setDraft({ ...draft, slug: event.target.value })}
								/>
							</label>
							<label className="grid gap-1.5 text-sm font-medium">
								Plan
								<select
									className="h-9 rounded-md border border-input bg-background px-2.5 text-sm"
									value={draft.plan}
									onChange={(event) => setDraft({ ...draft, plan: event.target.value as Organization['plan'] })}
								>
									{(['starter', 'growth', 'enterprise'] as const).map((plan) => (
										<option key={plan}>{plan}</option>
									))}
								</select>
							</label>
						</div>
						<div className="mt-6 flex justify-end gap-2">
							<Button type="button" variant="outline" onClick={() => setDraft(null)}>
								Cancel
							</Button>
							<Button type="submit" disabled={createOrganization.isPending}>
								{createOrganization.isPending ? 'Creating...' : 'Create organization'}
							</Button>
						</div>
					</form>
				</div>
			)}
		</section>
	);
}

export default Organizations;
