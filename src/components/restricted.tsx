import { ShieldCheck } from 'lucide-react';
import { Link } from 'react-router';
import { routes } from '@/constants';

const Restricted = () => {
	return (
		<section className="grid min-h-82.5 place-content-center justify-items-center gap-2 text-center text-muted-foreground">
			<ShieldCheck size={38} />
			<h2 className="my-1 text-3xl font-bold tracking-tight text-foreground">Access restricted</h2>
			<p className="mb-3 text-muted-foreground">Your current permissions don’t allow this area.</p>
			<Link className="button" to={routes.app.tickets}>
				Return to tickets
			</Link>
		</section>
	);
};

export default Restricted;
