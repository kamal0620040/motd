// Helper to format organization ID slugs (e.g. "himal-tech" -> "Himal Tech")
export const formatOrgName = (id: string | null) => {
	if (!id) return 'Platform User';
	return id
		.split('-')
		.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
		.join(' ');
};
