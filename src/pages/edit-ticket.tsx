import Loading from '@/components/loading';
import { api } from '@/api';
import { useAuthContext } from '@/store/auth';
import { queryKeys } from '@/constants';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router';
import TicketForm from './ticket-form';
import Restricted from '@/components/restricted';

function EditTicket() {
	const { id = '' } = useParams();
	const { user, orgId } = useAuthContext();

	const { data, isLoading } = useQuery({
		queryKey: queryKeys.ticket(id, user?.id, orgId),
		queryFn: () => api.ticket(id, orgId),
		enabled: !!user && !!orgId,
	});

	return isLoading ? <Loading /> : data ? <TicketForm edit={data} /> : <Restricted />;
}

export default EditTicket;
