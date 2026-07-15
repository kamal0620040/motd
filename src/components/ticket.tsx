import { api } from '@/api';
import { useAuthContext, usePermissionStore } from '@/store/auth';
import { hasAccess } from '@/utils/auth';
import { Permissions, queryKeys, routes } from '@/constants';
import { CirclePlus } from 'lucide-react';
import { useState } from 'react';
import Loading from './loading';
import Restricted from './restricted';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { Input } from './ui/input';
import StatusFilter from './status-filter';
import TicketTable from './ticket-table';

function Tickets() {
	const { user, matrix, orgId } = useAuthContext();
	const [search, setSearch] = useState('');
	const [status, setStatus] = useState('all');
	const { data, isLoading } = useQuery({
		queryKey: queryKeys.tickets(
			user?.id,
			orgId,
			usePermissionStore((s) => s.permissionVersion)
		),
		queryFn: () => api.tickets(orgId),
		enabled: !!user && !!orgId,
	});

	if (!user || !hasAccess(user, Permissions.tickets.view, matrix)) return <Restricted />;

	if (isLoading) return <Loading />;

	const list = (data ?? []).filter(
		(ticket) =>
			(status === 'all' || ticket.status === status) &&
			`${ticket.number} ${ticket.title} ${ticket.requesterName}`.toLowerCase().includes(search.toLowerCase())
	);

	return (
		<section className="mx-auto max-w-7xl p-10">
			<div className="mb-7 flex items-start justify-between gap-6">
				<div>
					<h2 className="mb-1.5 text-[25px] font-bold tracking-[-0.04em] text-foreground">Tickets</h2>
					<p className="text-sm text-muted-foreground">Track and resolve support requests for your workspace.</p>
				</div>
				{hasAccess(user, Permissions.tickets.create, matrix) && (
					<Link
						className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/80"
						to={routes.app.ticketsNew}
					>
						<CirclePlus size={17} />
						New ticket
					</Link>
				)}
			</div>
			<div className="mb-5 flex flex-col gap-2.5 sm:flex-row">
				<Input
					className="w-full max-w-92.5"
					placeholder="Search tickets..."
					value={search}
					onChange={(e) => setSearch(e.target.value)}
				/>
				<StatusFilter status={status} setStatus={setStatus} />
			</div>
			<TicketTable list={list} />
		</section>
	);
}

export default Tickets;
