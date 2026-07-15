import type { Users } from 'lucide-react';

function StatCard({ label, value, icon: Icon }: { label: string; value: string; icon: typeof Users }) {
	return (
		<div className="flex justify-between rounded-xl border bg-card p-4">
			<div>
				<p className="mb-2 text-xs text-muted-foreground">{label}</p>
				<strong className="text-3xl font-bold capitalize text-foreground">{value}</strong>
			</div>
			<Icon size={21} />
		</div>
	);
}

export default StatCard;
