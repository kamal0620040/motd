import { defaultPermissions, users } from '@/components/mock/data';
import { effectiveOrg } from '@/components/utils/auth';
import type { Permission, Role, RolePermissions } from '@/types/user';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type SessionState = {
	activeUserId: string | null;
	selectedOrganizationId: string | null;
	switchUser: (id: string, orgId?: string | null) => void;
	selectOrganization: (id: string) => void;
};

export const useSessionStore = create<SessionState>()(
	persist(
		(set) => ({
			activeUserId: null,
			selectedOrganizationId: null,
			switchUser: (activeUserId, selectedOrganizationId) =>
				set(() => ({
					activeUserId,
					selectedOrganizationId: selectedOrganizationId,
				})),
			selectOrganization: (selectedOrganizationId) => set({ selectedOrganizationId }),
		}),
		{ name: 'field-desk-session' }
	)
);

type PermissionState = {
	rolePermissions: RolePermissions;
	permissionVersion: number;
	setPermission: (role: Role, permission: Permission, allowed: boolean) => void;
	restoreDefaults: () => void;
};

export const usePermissionStore = create<PermissionState>()(
	persist(
		(set) => ({
			rolePermissions: defaultPermissions,
			permissionVersion: 0,
			setPermission: (role, permission, allowed) =>
				set((s) => ({
					rolePermissions: {
						...s.rolePermissions,
						[role]: { ...s.rolePermissions[role], [permission]: allowed },
					},
					permissionVersion: s.permissionVersion + 1,
				})),
			restoreDefaults: () =>
				set((s) => ({
					rolePermissions: structuredClone(defaultPermissions),
					permissionVersion: s.permissionVersion + 1,
				})),
		}),
		{ name: 'field-desk-permissions' }
	)
);

export const useAuthContext = () => {
	const activeUserId = useSessionStore((s) => s.activeUserId);
	const selectedOrg = useSessionStore((s) => s.selectedOrganizationId);
	const matrix = usePermissionStore((s) => s.rolePermissions);
	const user = users.find((u) => u.id === activeUserId);

	return {
		user,
		selectedOrg,
		matrix,
		orgId: user ? effectiveOrg(user, selectedOrg || '') : '',
	};
};
