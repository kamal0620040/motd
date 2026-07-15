import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { usePermissionStore, useSessionStore } from '@/store/auth';
import { api } from '@/api';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { User } from '@/types/user';
import { queryKeys, routes } from '@/constants';
import { Building, Building2 } from 'lucide-react';
import { useNavigate } from 'react-router';

function Session() {
	const startSession = useSessionStore((s) => s.startSession);
	const queryClient = useQueryClient();
	const { data: users = [] } = useQuery({ queryKey: queryKeys.demoUsers(), queryFn: api.demoUsers });
	const navigate = useNavigate();

	const groupedUsers = users.reduce(
		(acc, user) => {
			const key = user.organizationId ?? 'platform';

			if (!acc[key]) {
				acc[key] = [];
			}

			acc[key].push(user);
			return acc;
		},
		{} as Record<string, User[]>
	);

	return (
		<div className="grid h-screen grid-cols-1 overflow-hidden lg:grid-cols-[0.9fr_1.1fr]">
			<div className="flex flex-col gap-4 bg-gray-900 p-[clamp(36px,8vw,130px)]">
				<div className="flex items-center gap-4 text-4xl font-bold text-white">FieldDesk</div>

				<div className="mt-2 md:mt-8 flex flex-1 flex-col md:gap-8">
					<h1 className="text-[clamp(34px,5vw,62px)] leading-10 text-gray-200 md:leading-16">
						Welcome to your support desk.
					</h1>

					<p className="mt-2 text-md text-gray-300">
						Choose a seeded account to explore FieldDesk’s scoped access and live permission controls.
					</p>
				</div>
			</div>

			<div className="overflow-y-auto">
				<div className="mx-auto p-[clamp(36px,7vw,96px)]">
					<h2 className="mb-2 text-[27px] font-semibold tracking-tight">Start a demo session</h2>

					<p className="mb-6 text-muted-foreground">
						Select organization and its user to see its organization scope and available actions.
					</p>

					<div className="grid gap-2">
						<Accordion className="max-w-lg">
							{Object.entries(groupedUsers).map(([organizationId, users]) => (
								<AccordionItem key={organizationId} value={organizationId}>
									<AccordionTrigger>
										{organizationId === 'platform' ? (
											<div className="flex items-center gap-2">
												<Building />
												Platform Users
											</div>
										) : (
											<div className="flex items-center gap-2">
												<Building2 />
												{organizationId
													.split('-')
													.map((word) => word[0].toUpperCase() + word.slice(1))
													.join(' ')}
											</div>
										)}
									</AccordionTrigger>

									<AccordionContent>
										<div className="space-y-2">
											{users.map((user) => (
												<button
													key={user.id}
													className="flex w-full items-center justify-between rounded-md border p-3 text-left hover:bg-muted cursor-pointer"
													onClick={() => {
														api.login(user.id).then(async (session) => {
															queryClient.clear();
															startSession(session.token, session.user, session.selectedOrganizationId);
															if (session.user.organizationId === null) {
																await queryClient.fetchQuery({
																	queryKey: queryKeys.organizations(session.user.id),
																	queryFn: api.organizations,
																});
															}
															const permissions = await api.permissions();
															usePermissionStore.setState({ rolePermissions: permissions });
															queryClient.setQueryData(queryKeys.permissions(), permissions);
															navigate(routes.app.tickets);
														});
													}}
												>
													<div className="flex items-center gap-3">
														<img src={user.avatar} alt={user.name} className="h-10 w-10 rounded-full" />

														<div className="flex flex-col">
															<p className="font-medium">{user.name}</p>
															<p className="text-sm text-muted-foreground -mt-4">{user.email}</p>
														</div>
													</div>

													<span className="rounded bg-muted px-2 py-1 text-xs capitalize">
														{user.role.replace('_', ' ')}
													</span>
												</button>
											))}
										</div>
									</AccordionContent>
								</AccordionItem>
							))}
						</Accordion>
					</div>
				</div>
			</div>
		</div>
	);
}

export default Session;
