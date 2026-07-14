import Loading from '@/components/loading';
import Restricted from '@/components/restricted';
import { api } from '@/mock/api';
import { users } from '@/mock/data';
import { useAuthContext } from '@/store/auth';
import { useQuery } from '@tanstack/react-query';
import { Building2, ChevronRight } from 'lucide-react';
import { Link } from 'react-router';
import { Badge } from '@/components/ui/badge';

function Organizations() {
  const { user } = useAuthContext();

  const { data, isLoading } = useQuery({
    queryKey: ["organizations", user?.id],
    queryFn: () => api.organizations(user!),
    enabled: !!user,
  });
  
  if (!user) return <Restricted />;
  
  if (isLoading) return <Loading />;
  
  return (
    <section className="mx-auto max-w-7xl p-10">
      <div className="mb-7 flex items-start justify-between gap-6">
        <div>
          <h2 className="mb-1.5 text-[25px] font-bold tracking-[-0.04em] text-foreground">Organizations</h2>
          <p className="text-sm text-muted-foreground">Organizations available within your access scope.</p>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {data?.map((org) => (
          <Link
            to={`/app/organizations/${org.id}`}
            className="block rounded-xl border bg-card p-5 transition-all hover:border-muted-foreground/30 hover:shadow-lg"
            key={org.id}
          >
            <div className="flex h-10.5 w-10.5 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Building2 size={22} />
            </div>
            <span className="float-right -mt-9">
                <Badge className='text-[10px] bg-gray-200 text-gray-700 capitalize'>{org.plan}</Badge>
            </span>
            <h3 className='mb-1 mt-5 text-lg font-semibold text-foreground'>{org.name}</h3>
            <p className="mb-5 text-sm text-muted-foreground">
              {users.filter((user) => user.organizationId === org.id).length} active
              staff members
            </p>
            <span className="flex items-center gap-0.5 text-xs font-medium text-primary hover:underline">
              View organization <ChevronRight size={15} />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default Organizations