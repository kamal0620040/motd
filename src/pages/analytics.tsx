import Loading from "@/components/loading";
import Restricted from "@/components/restricted";
import { api } from "@/mock/api";
import { useAuthContext } from "@/store/auth";
import { hasAccess } from "@/utils/auth";
import { BarChart3, ClipboardList, ShieldCheck, type Users } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { StatusBarChart } from "@/components/status-bar-chart";

function Stat({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: typeof Users;
}) {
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

function Analytics() {
  const { user, selectedOrgId, matrix, orgId } = useAuthContext();
  
  const { data = [], isLoading } = useQuery({
    queryKey: ["analytics", user?.id, orgId],
    queryFn: () => api.tickets(user!, selectedOrgId, matrix),
    enabled: !!user,
  });

  if (!user || !hasAccess(user, "analytics:view", matrix)) return <Restricted />;
  
  if (isLoading) return <Loading />;
  
  const open = data.filter((t) =>
    ["open", "pending", "new"].includes(t.status),
  ).length;

  const resolved = data.filter(
    (t) => t.status === "resolved" || t.status === "closed",
  ).length;
  
  const groups = (values: string[]) =>
    values.map((label) => ({
      label,
      count: data.filter((t) => t.status === label || t.priority === label)
        .length,
    }));

    return (
    <section className="mx-auto max-w-7xl p-10">
      <div className="mb-7 flex items-start justify-between gap-6">
        <div>
          <h2 className="mb-1.5 text-[25px] font-bold tracking-[-0.04em] text-foreground">Analytics</h2>
          <p className="text-sm text-muted-foreground">Ticket insights for your active organization.</p>
        </div>
      </div>
      <div className="mb-7 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Stat
          label="Total tickets"
          value={String(data.length)}
          icon={ClipboardList}
        />
        <Stat label="Open tickets" value={String(open)} icon={BarChart3} />
        <Stat
          label="Resolved tickets"
          value={String(resolved)}
          icon={ShieldCheck}
        />
      </div>
      <div className="grid gap-4.5 md:grid-cols-2">
        <StatusBarChart
        title="Status Distribution"
        subtitle="Current count of issues by status."
        data={groups(["new", "open", "pending", "resolved", "closed"])}
        color="#0f766e"
      />
      <StatusBarChart
        title="Priority Distribution"
        subtitle="Current count of issues by priority levels."
        data={groups(["low", "medium", "high", "urgent"])}
        color="#0f766e"
      />
      </div>
    </section>
  );
}


export default Analytics;