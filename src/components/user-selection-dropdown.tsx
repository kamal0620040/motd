import type { User } from '@/types/user';
import {
	Combobox,
	ComboboxTrigger,
	ComboboxContent,
	ComboboxValue,
	ComboboxList,
	ComboboxItem,
	ComboboxInput,
	ComboboxEmpty,
	ComboboxGroup,
	ComboboxLabel,
	ComboboxCollection,
} from './ui/combobox';
import { api } from '@/api';
import { Button } from './ui/button';
import { ChevronDown } from 'lucide-react';
import { formatOrgName } from '@/utils/common';
import { usePermissionStore, useSessionStore } from '@/store/auth';
import { queryKeys } from '@/constants';
import { useQueryClient } from '@tanstack/react-query';
import type { GroupedUsers } from './shell';

const UserSelectionDropdown = ({ users, currentUser }: { users: GroupedUsers[]; currentUser: User | null }) => {
	const startSession = useSessionStore((s) => s.startSession);
	const queryClient = useQueryClient();

	return (
		<Combobox
			items={users}
			value={currentUser}
			onValueChange={(value) => {
				if (value)
					api.login(value.id).then(async (session) => {
						queryClient.clear();
						startSession(session.token, session.user, session.selectedOrganizationId);
						if (session.user.organizationId === null) {
							await queryClient.fetchQuery({
								queryKey: queryKeys.organizations(session.user.id),
								queryFn: api.organizations,
							});
						}
						const permissions = await api.permissions();
						usePermissionStore.setState({ rolePermissions: permissions });
						queryClient.setQueryData(['permissions'], permissions);
					});
			}}
			itemToStringLabel={(user) => user?.name ?? ''}
			itemToStringValue={(user) => user?.id ?? ''}
			isItemEqualToValue={(item, value) => item.id === value?.id}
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
										<img src={item.avatar} alt={item.name} className="w-5 h-5 rounded-full object-cover shrink-0" />
										<span>{item.name}</span>
									</ComboboxItem>
								)}
							</ComboboxCollection>
						</ComboboxGroup>
					)}
				</ComboboxList>
			</ComboboxContent>
		</Combobox>
	);
};

export default UserSelectionDropdown;
