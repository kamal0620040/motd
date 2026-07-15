import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import Session from '@/pages/session';
import Shell from '@/components/shell';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Tickets from '@/components/ticket';
import Organizations from '@/pages/organization';
import Analytics from '@/pages/analytics';
import Permissions from '@/pages/permission';
import { Toaster } from 'sonner';
import TicketForm from '@/pages/ticket-form';
import EditTicket from '@/pages/edit-ticket';
import TicketDetail from '@/pages/ticket-details';
import OrganizationDetail from '@/pages/organization-detail';

function AppRoutes() {
	return (
		<BrowserRouter>
			<Routes>
				<Route path="/" element={<Navigate to="/session" replace />} />
				<Route path="/session" element={<Session />} />
				<Route path="/app" element={<Shell />}>
					<Route path="tickets" element={<Tickets />} />
					<Route path="organizations" element={<Organizations />} />
					<Route path="organizations/:id" element={<OrganizationDetail />} />
					<Route path="analytics" element={<Analytics />} />
					<Route path="permissions" element={<Permissions />} />
					<Route path="tickets/new" element={<TicketForm />} />
					<Route path="tickets/:id" element={<TicketDetail />} />
					<Route path="tickets/:id/edit" element={<EditTicket />} />
				</Route>
			</Routes>
		</BrowserRouter>
	);
}

const queryClient = new QueryClient({
	defaultOptions: { queries: { retry: 1, staleTime: 15_000 } },
});

function App() {
	return (
		<QueryClientProvider client={queryClient}>
			<AppRoutes />
			<Toaster position="bottom-right" richColors />
		</QueryClientProvider>
	);
}

export default App;
