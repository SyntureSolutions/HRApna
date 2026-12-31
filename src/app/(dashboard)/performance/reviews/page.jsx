"use client";

import { Suspense, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CalendarRange, ClipboardCheck, FileText, UserPlus, ClipboardList } from "lucide-react";
import { ErrorBox, inputCls, Loading, PageHeader, TabBar, useApi } from "@/components/performance/ui";
import CyclesTab from "@/components/performance/CyclesTab";
import FormsTab from "@/components/performance/FormsTab";
import AssignTab from "@/components/performance/AssignTab";
import EvaluationsTab from "@/components/performance/EvaluationsTab";

const TABS = [
  { id: "cycles", label: "Review Cycles", icon: CalendarRange },
  { id: "forms", label: "Appraisal Forms", icon: FileText },
  { id: "assign", label: "Assign Employees", icon: UserPlus },
  { id: "evaluations", label: "Evaluate & Publish", icon: ClipboardCheck },
];

function ReviewManagement() {
  const router = useRouter();
  const params = useSearchParams();
  const tab = TABS.some((t) => t.id === params.get("tab")) ? params.get("tab") : "cycles";
  const { data, error, loading, reload } = useApi("/cycles");
  const cycles = data?.cycles || [];
  const cycle = cycles.find((c) => c._id === params.get("cycle")) || cycles[0];

  const go = useCallback((next) => {
    const q = new URLSearchParams({ tab: next.tab });
    const id = next.cycle || params.get("cycle");
    if (id) q.set("cycle", id);
    router.replace(`/performance/reviews?${q}`, { scroll: false });
  }, [params, router]);

  const cyclePicker = cycles.length > 0 && (
    <select aria-label="Review cycle" className={`${inputCls} sm:!w-72`} value={cycle._id} onChange={(e) => go({ tab, cycle: e.target.value })}>
      {cycles.map((c) => <option key={c._id} value={c._id}>{c.name}{c.status === "Closed" ? " (closed)" : ""}</option>)}
    </select>
  );
  const props = { cycles, cycle, cyclePicker, reload, go };

  return (
    <div className="space-y-6">
      <PageHeader icon={ClipboardList} title="Review Management" subtitle="Create cycles and forms, assign employees, evaluate and publish" />
      <TabBar tabs={TABS} value={tab} onChange={(id) => go({ tab: id })} />
      {error ? <ErrorBox message={error} onRetry={reload} /> : loading ? <Loading /> : (
        <>
          {tab === "cycles" && <CyclesTab {...props} />}
          {tab === "forms" && <FormsTab />}
          {tab === "assign" && <AssignTab key={cycle?._id} {...props} />}
          {tab === "evaluations" && <EvaluationsTab {...props} />}
        </>
      )}
    </div>
  );
}

export default function ReviewManagementPage() {
  return <Suspense fallback={<Loading />}><ReviewManagement /></Suspense>;
}
