import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxTrigger,
  ComboboxValue,
  ComboboxContent,
  ComboboxInput,
  ComboboxEmpty,
  ComboboxList,
  ComboboxItem,
} from "@/components/ui/combobox";
import { api } from "@/mock/api";
import { useAuthContext } from "@/store/auth";
import { hasAccess, canModifyTicket } from "@/utils/auth";
import Restricted from "@/components/restricted";
import { toast } from "sonner";
import type { Ticket } from "@/types/ticket";

const formatValue = (str?: string) => {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
};

// Helper arrays for the Combobox collections
const priorities = ["low", "medium", "high", "urgent"].map((p) => ({ id: p, name: formatValue(p) }));
const statuses = ["new", "open", "pending", "resolved", "closed"].map((s) => ({ id: s, name: formatValue(s) }));

function TicketForm({ edit }: { edit?: Ticket }) {
  const { user, selectedOrgId, matrix, orgId } = useAuthContext();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [form, setForm] = useState<Partial<Ticket>>(
    edit ?? { priority: "medium", status: "new" },
  );

  const { data: staff = [] } = useQuery({
    queryKey: ["staff", orgId],
    queryFn: () => api.staff(orgId),
    enabled: !!orgId,
  });

  const mutation = useMutation({
    mutationFn: () => api.saveTicket(form, user!, selectedOrgId),
    onSuccess: (ticket) => {
      qc.invalidateQueries({ queryKey: ["tickets"] });
      toast.success(edit ? "Ticket updated" : "Ticket created");
      navigate(`/app/tickets/${ticket.id}`);
    },
  });

  if (
    !user ||
    !hasAccess(user, edit ? "tickets:edit" : "tickets:create", matrix) ||
    (edit && !canModifyTicket(user, edit, "edit", matrix))
  )
    return <Restricted />;

  const change = (key: keyof Ticket, value: unknown) =>
    setForm((f) => ({ ...f, [key]: value }));
  
  const currentPriorityObj = priorities.find((p) => p.id === form.priority) || { id: "medium", name: "Medium" };
  const currentStatusObj = statuses.find((s) => s.id === form.status) || { id: "new", name: "New" };

  const activeStaff = staff.filter((s) => s.active);
  const currentAssigneeObj = activeStaff.find((s) => s.id === form.assigneeId) || { id: "", name: "Unassigned" };

  return (
    <section className="mx-auto max-w-7xl p-10">
      <div className="mb-7 flex items-start justify-between gap-6">
        <div>
          <h2 className="mb-1.5 text-[25px] font-bold tracking-[-0.04em] text-foreground">
            {edit ? "Edit ticket" : "Create ticket"}
          </h2>
          <p className="text-sm text-muted-foreground">
            {edit
              ? `Update #${edit.number}`
              : "Log a support request for this organization."}
          </p>
        </div>
      </div>
      <form
        className="grid max-w-195 gap-4 rounded-xl border bg-card p-6"
        onSubmit={(e) => {
          e.preventDefault();
          if (
            !form.title ||
            !form.description ||
            !form.requesterName ||
            !form.requesterEmail
          ) {
              return toast.error("Complete all required fields");
          }
          mutation.mutate();
        }}
      >
        <label className="grid gap-1.75 text-xs font-semibold text-muted-foreground">
          Subject
          <Input value={form.title ?? ""} onChange={(e) => change("title", e.target.value)} required />
        </label>
        
        <label className="grid gap-1.75 text-xs font-semibold text-muted-foreground">
          Description
          <Textarea className="resize-y" rows={5} value={form.description ?? ""} onChange={(e) => change("description", e.target.value)} required />
        </label>
        
        <div className="grid gap-4 md:grid-cols-2">
          <label className="grid gap-1.75 text-xs font-semibold text-muted-foreground">
            Requester name
            <Input value={form.requesterName ?? ""} onChange={(e) => change("requesterName", e.target.value)} required />
          </label>
          
          <label className="grid gap-1.75 text-xs font-semibold text-muted-foreground">
            Requester email
            <Input
              type="email"
              value={form.requesterEmail ?? ""}
              onChange={(e) => change("requesterEmail", e.target.value)}
              required
            />
          </label>

          {/* Priority Combobox */}
          <label className="grid gap-1.75 text-xs font-semibold text-muted-foreground">
            Priority
            <Combobox
              items={priorities}
              filter={null}
              value={currentPriorityObj}
              onValueChange={(val) => val && change("priority", val.id)}
              itemToStringValue={(item) => item?.name || ""}
            >
              <ComboboxTrigger render={
                <Button type="button" variant="outline" className="w-full justify-between font-normal mt-1">
                  <ComboboxValue>{(val) => val?.name}</ComboboxValue>
                  <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
                </Button>
              } />
              <ComboboxContent>
                <ComboboxList>
                  {priorities.map((p) => (
                    <ComboboxItem key={p.id} value={p}>
                      {p.name}
                    </ComboboxItem>
                  ))}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          </label>

          {/* Status Combobox */}
          <label className="grid gap-1.75 text-xs font-semibold text-muted-foreground">
            Status
            <Combobox
              items={statuses}
              filter={null}
              value={currentStatusObj}
              onValueChange={(val) => val && change("status", val.id)}
              itemToStringValue={(item) => item?.name || ""}
            >
              <ComboboxTrigger render={
                <Button type="button" variant="outline" className="w-full justify-between font-normal mt-1">
                  <ComboboxValue>{(val) => val?.name}</ComboboxValue>
                  <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
                </Button>
              } />
              <ComboboxContent>
                <ComboboxList>
                  {statuses.map((s) => (
                    <ComboboxItem key={s.id} value={s}>
                      {s.name}
                    </ComboboxItem>
                  ))}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          </label>

          {/* Assignee Combobox (Conditional Access Check) */}
          {hasAccess(user, "tickets:assign", matrix) && (
            <label className="grid gap-1.75 text-xs font-semibold text-muted-foreground md:col-span-2">
              Assignee
              <Combobox
                items={activeStaff.map((s) => ({ id: s.id, name: s.name }))}
                value={currentAssigneeObj}
                onValueChange={(val) => change("assigneeId", val?.id || null)}
                itemToStringValue={(item) => item?.name || ""}
              >
                <ComboboxTrigger render={
                  <Button type="button" variant="outline" className="w-full justify-between font-normal mt-1">
                    <ComboboxValue>{(val) => val?.name}</ComboboxValue>
                    <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                } />
                <ComboboxContent>
                  <ComboboxInput showTrigger={false} placeholder="Search staff..." />
                  <ComboboxEmpty>No staff found.</ComboboxEmpty>
                  <ComboboxList>
                    <ComboboxItem key="unassigned" value={{ id: "", name: "Unassigned" }}>
                      Unassigned
                    </ComboboxItem>
                    {activeStaff.map((s) => (
                      <ComboboxItem key={s.id} value={{ id: s.id, name: s.name }}>
                        {s.name}
                      </ComboboxItem>
                    ))}
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
            </label>
          )}
        </div>
        
        <div className="mt-2 flex justify-end gap-2">
          <Button
            type="button"
            className="bg-secondary text-secondary-foreground hover:bg-secondary/90"
            onClick={() => navigate(-1)}
          >
            Cancel
          </Button>
          <Button className="button" type="submit" disabled={mutation.isPending}>
            {mutation.isPending
              ? "Saving..."
              : edit
                ? "Save changes"
                : "Create ticket"}
          </Button>
        </div>
      </form>
    </section>
  );
}

export default TicketForm;