'use client';

import MainLayout from '@/frontend/admin/provider/layout/LayoutProvider';
import AuthGuard from '@/frontend/admin/provider/auth/AuthGuard';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <MainLayout>
        {children}
      </MainLayout>
    </AuthGuard>
  );
}
