import { Suspense } from "react";
import { CapsulesManager } from "@/components/admin/CapsulesManager";

export default function AdminCapsulesPage() {
  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost:3000";
  const protocol = process.env.NEXT_PUBLIC_PROTOCOL || "http";

  return (
    <Suspense
      fallback={
        <div className="p-8 font-mono text-xs text-[var(--capsule-muted)]">
          Memuat manajemen kapsul...
        </div>
      }
    >
      <CapsulesManager rootDomain={rootDomain} protocol={protocol} />
    </Suspense>
  );
}
