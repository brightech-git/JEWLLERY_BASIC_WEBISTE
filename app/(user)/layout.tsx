import MainLayout from "@/frontend/both/provider/layout/LayoutProvider";

export default function UserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <MainLayout>
      {children}
    </MainLayout>
  )
}