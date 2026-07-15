import { api } from '@/api';
import { queryKeys, routes } from '@/constants';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { TicketBadge } from './ticket-badge';
import { formatDistanceToNow } from 'date-fns';
import { ClipboardList } from 'lucide-react';
import type { Ticket } from '@/types/ticket';

type TicketTableProps = {
	list: Ticket[];
};

const EmptyTicketState = () => (
	<div className="grid min-h-47.5 place-items-center text-center text-muted-foreground">
		<div className="flex flex-col items-center">
			<ClipboardList size={28} />
			<h3 className="text-lg font-semibold">No tickets found</h3>
			<p className="mb-3 text-sm">Try changing your filters.</p>
		</div>
	</div>
);

const TicketTable = ({ list }: TicketTableProps) => {
	const { data: users = [] } = useQuery({ queryKey: queryKeys.demoUsers(), queryFn: api.demoUsers });
	return (
		<div className="overflow-auto rounded-xl border bg-card">
			<table className="w-full border-collapse text-left text-sm">
				<thead>
					<tr>
						<th className="bg-muted px-4 py-3 text-[10px] font-medium uppercase tracking-wider text-gray-800">
							Ticket
						</th>
						<th className="bg-muted px-4 py-3 text-[10px] font-medium uppercase tracking-wider text-gray-800">
							Status
						</th>
						<th className="bg-muted px-4 py-3 text-[10px] font-medium uppercase tracking-wider text-gray-800">
							Priority
						</th>
						<th className="bg-muted px-4 py-3 text-[10px] font-medium uppercase tracking-wider text-gray-800">
							Requester
						</th>
						<th className="bg-muted px-4 py-3 text-[10px] font-medium uppercase tracking-wider text-gray-800">
							Assignee
						</th>
						<th className="bg-muted px-4 py-3 text-[10px] font-medium uppercase tracking-wider text-gray-800">
							Updated
						</th>
					</tr>
				</thead>
				<tbody>
					{list.map((ticket) => {
						const assignee = users.find((u) => u.id === ticket.assigneeId);
						return (
							<tr key={ticket.id} className="group hover:bg-accent/40">
								<td className="border-t px-4 py-4 text-muted-foreground">
									<Link className="grid gap-1 font-semibold text-foreground/80" to={routes.app.ticket(ticket.id)}>
										<span className="text-xs font-medium text-muted-foreground">#{ticket.number}</span>
										{ticket.title}
									</Link>
								</td>
								<td className="border-t px-4 py-4 text-muted-foreground">
									<TicketBadge value={ticket.status} />
								</td>
								<td className="border-t px-4 py-4 text-muted-foreground">
									<TicketBadge className="border-t" value={ticket.priority} />
								</td>
								<td className="border-t px-4 py-4 text-muted-foreground">{ticket.requesterName}</td>
								<td className="border-t px-4 py-4 text-muted-foreground">
									{assignee?.name ?? <span className="muted">Unassigned</span>}
								</td>
								<td className="border-t px-4 py-4 text-muted-foreground">
									{formatDistanceToNow(new Date(ticket.updatedAt), {
										addSuffix: true,
									})}
								</td>
							</tr>
						);
					})}
				</tbody>
			</table>
			{!list.length && <EmptyTicketState />}
		</div>
	);
};

export default TicketTable;
