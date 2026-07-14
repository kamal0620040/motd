import { BrowserRouter, Route, Routes } from 'react-router';
import Session from '@/pages/session';
import Shell from '@/components/shell';

function AppRoutes() {
	return (
		<BrowserRouter>
			<Routes>
				<Route path="/session" element={<Session />} />
				<Route path="/app" element={<Shell />}>
					<Route path="tickets" element={<div>Ticket Page</div>} />
				</Route>
			</Routes>
		</BrowserRouter>
	);
}

function App() {
	return <AppRoutes />;
}

export default App;
