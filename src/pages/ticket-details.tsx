import Loading from '@/components/loading';
import { TicketBadge } from '@/components/ticket-badge';
import { api } from '@/api';
import { useAuthContext, usePermissionStore } from '@/store/auth';
import { canModifyTicket } from '@/utils/auth';
import { queryKeys, routes } from '@/constants';
import { formatDistanceToNow } from 'date-fns';
import { ChevronRight, ClipboardList, Pencil, Trash2 } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';

function TicketDetail() {
	const { id = '' } = useParams();
	const { user, orgId, matrix } = useAuthContext();
	const nav = useNavigate();
	const qc = useQueryClient();
	const { data: users = [] } = useQuery({ queryKey: queryKeys.demoUsers(), queryFn: api.demoUsers });
	const { data: organizations = [] } = useQuery({
		queryKey: queryKeys.organizations(user?.id),
		queryFn: api.organizations,
		enabled: !!user,
	});

	const { data: ticket, isLoading } = useQuery({
		queryKey: queryKeys.ticket(
			id,
			user?.id,
			orgId,
			usePermissionStore((s) => s.permissionVersion)
		),
		queryFn: () => api.ticket(id, orgId),
		enabled: !!user && !!orgId,
	});

	const del = useMutation({
		mutationFn: () => api.deleteTicket(id),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: queryKeys.tickets() });
			toast.success('Ticket deleted');
			nav(routes.app.tickets);
		},
	});

	if (isLoading) return <Loading />;

	if (!ticket)
		return (
			<section className="mx-auto max-w-full flex justify-center p-10">
				<div className="mb-7 flex items-start justify-between gap-6">
					<section className="grid min-h-82.5 place-content-center justify-items-center gap-2 text-center text-muted-foreground">
						<ClipboardList size={38} />
						<h2 className="my-1 text-3xl font-bold tracking-tight text-foreground">Ticket not found</h2>
						<p className="mb-3 text-muted-foreground">This ticket does not exist or is outside your access scope.</p>
						<Link className="button" to={routes.app.tickets}>
							Back to tickets
						</Link>
					</section>
				</div>
			</section>
		);

	const assignee = users.find((user) => user.id === ticket.assigneeId);

	return (
		<section className="mx-auto max-w-7xl p-10">
			<div className="mb-4.5 flex items-center gap-1.25 text-xs text-muted-foreground">
				<Link className="transition-colors hover:text-primary" to={routes.app.tickets}>
					Tickets
				</Link>
				<ChevronRight size={14} />#{ticket.number}
			</div>
			<div className="mb-7 flex items-start justify-between gap-6">
				<div>
					<div className="text-xs font-medium text-muted-foreground">TICKET #{ticket.number}</div>
					<h2 className="mb-1.5 text-[25px] font-bold tracking-[-0.04em] text-foreground">{ticket.title}</h2>
					<div className="badges">
						<TicketBadge value={ticket.status} />
						<TicketBadge value={ticket.priority} />
					</div>
				</div>
				<div className="flex gap-2">
					{user && canModifyTicket(user, ticket, 'edit', matrix) && (
						<Link
							className="inline-flex items-center justify-center gap-1.75 rounded-md px-3.25 py-2.25 text-[13px] font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50 border bg-background text-foreground hover:bg-accent hover:text-accent-foreground"
							to={routes.app.ticketEdit(id)}
						>
							<Pencil size={16} />
							Edit
						</Link>
					)}
					{user && canModifyTicket(user, ticket, 'delete', matrix) && (
						<Button
							className="inline-flex items-center justify-center gap-1.75 rounded-md  px-3.25 py-2.25 text-[13px] font-semibold transition-colors cursor-pointer disabled:pointer-events-none disabled:opacity-50 bg-destructive text-white hover:bg-destructive/90"
							onClick={() => confirm(`Delete ticket #${ticket.number}?`) && del.mutate()}
						>
							<Trash2 size={16} />
							Delete
						</Button>
					)}
				</div>
			</div>
			<div className="grid gap-5 lg:grid-cols-[minmax(0,1.7fr)_minmax(240px,0.8fr)]">
				<article className="rounded-xl border bg-card p-6">
					<h3>Description</h3>
					<p>{ticket.description}</p>
					<h3 className="mt-3 text-foreground">Activity</h3>
					<div className="flex justify-between border-t py-3 text-[13px] text-muted-foreground">
						<span>Created</span>
						<span>
							{formatDistanceToNow(new Date(ticket.createdAt), {
								addSuffix: true,
							})}
						</span>
					</div>
					<div className="flex justify-between border-t py-3 text-[13px] text-muted-foreground">
						<span>Last updated</span>
						<span>
							{formatDistanceToNow(new Date(ticket.updatedAt), {
								addSuffix: true,
							})}
						</span>
					</div>
				</article>
				<aside className="meta">
					<h3>Details</h3>
					<div className="grid gap-1 border-t py-3.5">
						<span className="text-[11px] text-muted-foreground">Requester</span>
						<b>{ticket.requesterName}</b>
						<small>{ticket.requesterEmail}</small>
					</div>
					<div className="grid gap-1 border-t py-3.5">
						<span className="text-[11px] text-muted-foreground">Assignee</span>
						<b>{assignee?.name ?? 'Unassigned'}</b>
					</div>
					<div className="grid gap-1 border-t py-3.5">
						<span className="text-[11px] text-muted-foreground">Organization</span>
						<b>{organizations.find((o) => o.id === ticket.organizationId)?.name}</b>
					</div>
				</aside>
			</div>
		</section>
	);
}

export default TicketDetail;
