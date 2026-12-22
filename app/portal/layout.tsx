import { AppHeader } from "@/components/app-header";
import { requireClient } from "@/lib/auth";

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const viewer = await requireClient();
  return (
    <>
      <AppHeader
        area="Client area"
        who={viewer.fullName ?? viewer.email}
        links={[
          { href: "/portal", label: "My requests" },
          { href: "/portal/security", label: "Security" },
          ...(viewer.role === "admin" ? [{ href: "/admin", label: "Admin" }] : []),
        ]}
      />
      <main id="main" className="pt-wide py-8 md:py-12">{children}</main>
    </>
  );
}
