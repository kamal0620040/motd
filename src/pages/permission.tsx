import Restricted from '@/components/restricted';
import { permissionLabels, roleName } from '@/mocks/data';
import { useAuthContext, usePermissionStore } from '@/store/auth';
import type { Permission, Role } from '@/types/user';
import { hasAccess } from '@/utils/auth';
import { Permissions as PermissionsConstants, queryKeys } from '@/constants';
import { ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { api } from '@/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

function Permissions() {
	const { user, matrix } = useAuthContext();
	const restore = usePermissionStore((s) => s.restoreDefaults);
	const queryClient = useQueryClient();
	const updatePermission = useMutation({
		mutationFn: ({ role, permission, allowed }: { role: Role; permission: Permission; allowed: boolean }) =>
			api.updatePermission(role, permission, allowed),
		onSuccess: (next) => {
			usePermissionStore.setState({ rolePermissions: next });
			queryClient.invalidateQueries({ queryKey: queryKeys.permissions() });
		},
		onError: () => toast.error('Permission update failed'),
	});

	if (!user || !hasAccess(user, PermissionsConstants.permissions.manage, matrix)) return <Restricted />;

	const roles = Object.keys(roleName) as Role[];

	return (
		<section className="mx-auto max-w-7xl p-10">
			<div className="mb-7 flex items-start justify-between gap-6">
				<div>
					<h2 className="mb-1.5 text-[25px] font-bold tracking-[-0.04em] text-foreground">Permission management</h2>
					<p className="text-sm text-muted-foreground">
						Role permissions are a shared source of truth and take effect immediately.
					</p>
				</div>
				<Button
					type="reset"
					className="bg-red-50 text-red-700 hover:bg-red-100"
					onClick={() => {
						restore();
						toast.success('Default permissions restored');
					}}
				>
					Restore defaults
				</Button>
			</div>
			<div className="mb-4 flex items-center gap-2 rounded-lg border border-sky-200 bg-sky-50 p-3 text-[13px] text-sky-800 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-300">
				<ShieldCheck size={18} />
				<span>Organization membership remains a hard scope boundary, even when role permissions change.</span>
			</div>
			<div className="table-wrap matrix">
				<table className="w-full border-collapse text-left text-sm">
					<thead>
						<tr>
							<th className="bg-muted px-4 py-3 text-[10px] font-medium uppercase tracking-wider text-gray-800">
								Capability
							</th>
							{roles.map((role) => (
								<th
									key={role}
									className="bg-muted px-4 py-3 text-[10px] font-medium uppercase tracking-wider text-gray-800"
								>
									{roleName[role]}
								</th>
							))}
						</tr>
					</thead>
					<tbody>
						{(Object.keys(permissionLabels) as Permission[]).map((permission) => (
							<tr key={permission} className="group hover:bg-accent/40">
								<td className="border-t px-4 py-4 text-muted-foreground">
									<b>{permissionLabels[permission]}</b>
								</td>
								{roles.map((role) => (
									<td className="text-center border-t px-4 py-4 text-muted-foreground" key={role}>
										<input
											aria-label={`${roleName[role]} ${permissionLabels[permission]}`}
											type="checkbox"
											className="h-4 w-4 accent-primary"
											checked={matrix[role][permission]}
											onChange={(e) => {
												updatePermission.mutate({ role, permission, allowed: e.target.checked });
												toast.success(`${roleName[role]} permission updated`);
											}}
										/>
									</td>
								))}
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</section>
	);
}

export default Permissions;
