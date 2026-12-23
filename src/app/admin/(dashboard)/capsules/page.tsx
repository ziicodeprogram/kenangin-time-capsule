import { Suspense } from "react";
import { CapsulesManager } from "@/components/admin/CapsulesManager";

export default function AdminCapsulesPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 font-mono text-xs text-[var(--capsule-muted)]">
          Memuat manajemen kapsul...
        </div>
      }
    >
      <CapsulesManager />
    </Suspense>
  );
}
