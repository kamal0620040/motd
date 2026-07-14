import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import type { User } from '@/types/user';
import { Building, Building2 } from 'lucide-react';

const users: User[] = [
  {
    id: "u-super",
    organizationId: null,
    name: "Sagar Shrestha",
    email: "sagar@fielddesk.dev",
    avatar: "https://randomuser.me/api/portraits/men/11.jpg",
    role: "super_admin",
    active: true,
  },
  {
    id: "u-auditor",
    organizationId: null,
    name: "Anisha Karki",
    email: "anisha@fielddesk.dev",
    avatar: "https://randomuser.me/api/portraits/women/21.jpg",
    role: "auditor",
    active: true,
  },
  {
    id: "u-n-admin",
    organizationId: "himal-tech",
    name: "Ramesh Adhikari",
    email: "ramesh@himaltech.com.np",
    avatar: "https://randomuser.me/api/portraits/men/32.jpg",
    role: "org_admin",
    active: true,
  },
  {
    id: "u-n-lead",
    organizationId: "himal-tech",
    name: "Bikash Thapa",
    email: "bikash@himaltech.com.np",
    avatar: "https://randomuser.me/api/portraits/men/41.jpg",
    role: "team_lead",
    active: true,
  },
  {
    id: "u-n-agent",
    organizationId: "himal-tech",
    name: "Support Bot Alpha",
    email: "alpha@himaltech.com.np",
    avatar: "https://api.dicebear.com/9.x/bottts/svg?seed=Alpha",
    role: "agent",
    active: true,
  },
  {
    id: "u-n-agent2",
    organizationId: "himal-tech",
    name: "Support Bot Beta",
    email: "beta@himaltech.com.np",
    avatar: "https://api.dicebear.com/9.x/bottts/svg?seed=Beta",
    role: "agent",
    active: true,
  },
  {
    id: "u-r-lead",
    organizationId: "everest-digital",
    name: "Prakash Bhandari",
    email: "prakash@everestdigital.com.np",
    avatar: "https://randomuser.me/api/portraits/men/61.jpg",
    role: "team_lead",
    active: true,
  },
  {
    id: "u-r-agent",
    organizationId: "everest-digital",
    name: "Support Bot Gamma",
    email: "gamma@everestdigital.com.np",
    avatar: "https://api.dicebear.com/9.x/bottts/svg?seed=Gamma",
    role: "agent",
    active: true,
  },
  {
    id: "u-r-agent2",
    organizationId: "everest-digital",
    name: "Support Bot Delta",
    email: "delta@everestdigital.com.np",
    avatar: "https://api.dicebear.com/9.x/bottts/svg?seed=Delta",
    role: "agent",
    active: true,
  },
  {
    id: "u-a-admin",
    organizationId: "ktm-innovations",
    name: "Kabita Bhattarai",
    email: "kabita@ktminnovations.com.np",
    avatar: "https://randomuser.me/api/portraits/women/81.jpg",
    role: "org_admin",
    active: true,
  },
  {
    id: "u-a-agent",
    organizationId: "ktm-innovations",
    name: "Support Bot Sigma",
    email: "sigma@ktminnovations.com.np",
    avatar: "https://api.dicebear.com/9.x/bottts/svg?seed=Sigma",
    role: "agent",
    active: true,
  },
];

function Session() {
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
										{organizationId === 'platform'
											? (
                        <div className='flex items-center gap-2'>
                          <Building />
                          Platform Users
                        </div>
                      )
											: (
                        <div className='flex items-center gap-2'>
                          <Building2 />
                          {organizationId
                            .split('-')
                            .map((word) => word[0].toUpperCase() + word.slice(1))
                            .join(' ')}
                        </div>
                      )
                    }
									</AccordionTrigger>

									<AccordionContent>
										<div className="space-y-2">
											{users.map((user) => (
												<button
													key={user.id}
													className="flex w-full items-center justify-between rounded-md border p-3 text-left hover:bg-muted cursor-pointer"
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
