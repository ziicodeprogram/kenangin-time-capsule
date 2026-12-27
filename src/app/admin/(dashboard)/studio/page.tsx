import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { AdminTemplateStudio } from "@/components/admin/AdminTemplateStudio";

export const dynamic = "force-dynamic";

export default async function AdminStudioPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost:3000";
  const protocol = process.env.NEXT_PUBLIC_PROTOCOL || "http";

  return <AdminTemplateStudio rootDomain={rootDomain} protocol={protocol} />;
}
