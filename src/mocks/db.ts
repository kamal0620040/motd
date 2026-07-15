import { defaultPermissions, organizations, tickets, users } from '@/mocks/data';
import type { Organization } from '@/types/organization';
import type { Ticket } from '@/types/ticket';
import type { RolePermissions, User } from '@/types/user';

export type MockDatabase = {
	organizations: Organization[];
	tickets: Ticket[];
	users: User[];
	permissions: RolePermissions;
	sessions: Record<string, string>;
};

const key = 'field-desk-mock-db';

const seed = (): MockDatabase => ({
	organizations: structuredClone(organizations),
	tickets: structuredClone(tickets),
	users: structuredClone(users),
	permissions: structuredClone(defaultPermissions),
	sessions: {},
});

export const readDb = (): MockDatabase => {
	const stored = localStorage.getItem(key);
	if (!stored) {
		const database = seed();
		localStorage.setItem(key, JSON.stringify(database));
		return database;
	}
	return JSON.parse(stored) as MockDatabase;
};

export const writeDb = (database: MockDatabase) => localStorage.setItem(key, JSON.stringify(database));

export const resetDb = () => {
	const database = seed();
	writeDb(database);
	return database;
};
