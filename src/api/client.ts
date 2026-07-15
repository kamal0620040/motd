import { useSessionStore } from '@/store/auth';

export class ApiError extends Error {
	status: number;
	constructor(status: number, message: string) {
		super(message);
		this.status = status;
	}
}

export async function request<T>(path: string, options: RequestInit = {}, organizationId?: string): Promise<T> {
	const { token, selectedOrganizationId } = useSessionStore.getState();
	const response = await fetch(path, {
		...options,
		headers: {
			'content-type': 'application/json',
			...(token ? { authorization: `Bearer ${token}` } : {}),
			...((organizationId ?? selectedOrganizationId)
				? { 'x-organization-id': organizationId ?? selectedOrganizationId }
				: {}),
			...options.headers,
		},
	});
	if (!response.ok) {
		const body = (await response.json().catch(() => ({ message: 'Request failed' }))) as { message?: string };
		throw new ApiError(response.status, body.message ?? 'Request failed');
	}
	return response.status === 204 ? (undefined as T) : (response.json() as Promise<T>);
}
