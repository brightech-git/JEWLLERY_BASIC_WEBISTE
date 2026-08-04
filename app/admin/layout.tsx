import AdminProviders from "@/frontend/admin/provider/AllProvider/AllProvider";

// Scoped to the /admin subtree only — the admin panel has its own Redux
// store, Chakra theme, and query client, independent from the public
// storefront's providers in the root layout.
export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminProviders>{children}</AdminProviders>;
}
