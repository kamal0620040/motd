import { Combobox, ComboboxContent, ComboboxItem, ComboboxList, ComboboxTrigger, ComboboxValue } from './ui/combobox';
import { Button } from './ui/button';
import { ChevronDown } from 'lucide-react';

const taskStatuses = ['new', 'open', 'pending', 'resolved', 'closed'];

type StatusFilterProps = {
	status: string;
	setStatus: (status: string) => void;
};

const StatusFilter = ({ status, setStatus }: StatusFilterProps) => {
	return (
		<Combobox
			items={taskStatuses}
			filter={null}
			onValueChange={(value) => {
				if (value) setStatus(value);
			}}
			itemToStringValue={(item) => item}
			value={status}
		>
			<ComboboxTrigger
				render={
					<Button variant="outline" className="w-64 justify-between font-normal">
						<ComboboxValue>{(value) => (value === 'all' ? 'All statuses' : value.toUpperCase())}</ComboboxValue>
						<ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
					</Button>
				}
			/>
			<ComboboxContent>
				<ComboboxList>
					<ComboboxItem key="all" value={'all'}>
						All statuses
					</ComboboxItem>
					{taskStatuses.map((x) => {
						return (
							<ComboboxItem key={x} value={x}>
								{x.toUpperCase()}
							</ComboboxItem>
						);
					})}
				</ComboboxList>
			</ComboboxContent>
		</Combobox>
	);
};

export default StatusFilter;
