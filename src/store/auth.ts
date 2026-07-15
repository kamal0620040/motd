import { defaultPermissions } from '@/mocks/data';
import { effectiveOrg } from '@/utils/auth';
import type { Permission, Role, RolePermissions } from '@/types/user';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type SessionState = {
	activeUserId: string | null;
	token: string | null;
	user: import('@/types/user').User | null;
	selectedOrganizationId: string;
	startSession: (token: string, user: import('@/types/user').User, orgId: string) => void;
	endSession: () => void;
	selectOrganization: (id: string) => void;
};

export const useSessionStore = create<SessionState>()(
	persist(
		(set) => ({
			activeUserId: null,
			token: null,
			user: null,
			selectedOrganizationId: '',
			startSession: (token, user, selectedOrganizationId) =>
				set({ activeUserId: user.id, token, user, selectedOrganizationId }),
			endSession: () => set({ activeUserId: null, token: null, user: null, selectedOrganizationId: '' }),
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
	// selectedOrg is the organization selected in the session store/header | matters for platform users like Super Admin and Auditor, who can switch organizations.
	const selectedOrgId = useSessionStore((s) => s.selectedOrganizationId);
	const matrix = usePermissionStore((s) => s.rolePermissions);
	const user = useSessionStore((state) => state.user);
	const orgId = user ? effectiveOrg(user, selectedOrgId) : '';

	return {
		user,
		selectedOrgId,
		matrix,
		// orgId is the effective organization scope
		orgId,
	};
};
