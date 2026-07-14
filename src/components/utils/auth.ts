import type { Permission, RolePermissions, User } from '@/types/user';

export const isPlatformUser = (user: User) => user.organizationId === null;

export const hasAccess = (user: User, permission: Permission, matrix: RolePermissions) => matrix[user.role][permission];

export const effectiveOrg = (user: User, selectedOrganizationId: string) =>
	user.organizationId ?? selectedOrganizationId;
