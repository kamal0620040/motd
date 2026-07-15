import type { Organization } from '@/types/organization';
import { Combobox, ComboboxTrigger, ComboboxContent, ComboboxValue, ComboboxList, ComboboxItem } from './ui/combobox';
import { ChevronDown } from 'lucide-react';
import { Button } from './ui/button';

const OrganizationDropDown = ({
	organizations,
	selectOrg,
	org,
}: {
	organizations: Organization[];
	selectOrg: (id: string) => void;
	org: Organization | null;
}) => {
	return (
		<Combobox
			items={organizations}
			filter={null}
			onValueChange={(value) => {
				if (value) selectOrg(value.id);
			}}
			itemToStringValue={(organization) => organization?.name ?? ''}
			isItemEqualToValue={(item, value) => item.id === value?.id}
			value={org}
		>
			<ComboboxTrigger
				render={
					<Button variant="outline" className="w-64 justify-between font-normal">
						<ComboboxValue placeholder="Select organization">
							{(value: Organization | null) => value?.name ?? ''}
						</ComboboxValue>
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
	);
};

export default OrganizationDropDown;
