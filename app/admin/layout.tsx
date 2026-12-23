import { AppHeader } from "@/components/app-header";
import { requireAdmin } from "@/lib/auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const viewer = await requireAdmin();
  return (
    <>
      <AppHeader
        area="Admin"
        who={`${viewer.fullName ?? viewer.email}, 2FA on`}
        links={[
          { href: "/admin", label: "Requests" },
          { href: "/admin/journal", label: "Journal" },
          { href: "/portal", label: "Client view" },
        ]}
      />
      <main id="main" className="pt-wide py-8 md:py-12">{children}</main>
    </>
  );
}
