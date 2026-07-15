export async function enableMocking() {
	if (import.meta.env.VITE_API_MODE === 'real') return;
	const { worker } = await import('./browser');
	await worker.start({ onUnhandledRequest: 'bypass' });
}
