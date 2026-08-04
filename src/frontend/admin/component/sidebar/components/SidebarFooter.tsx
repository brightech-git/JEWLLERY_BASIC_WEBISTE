'use client';

import { useRouter } from 'next/navigation';
import { UserCircle, LogOut } from 'lucide-react';
import { useDispatch } from 'react-redux';

import { clearCredentials, type AuthUser } from '@/frontend/admin/store/slices/authSlice';
import { clearAdminTokenCookie } from '@/frontend/admin/utils/adminTokenCookie';

type SidebarFooterProps = {
  isOpen: boolean;
  user: AuthUser | null;
};

export function SidebarFooter({ isOpen, user }: SidebarFooterProps) {
  const router   = useRouter();
  const dispatch = useDispatch();

  const handleLogout = () => {
    dispatch(clearCredentials());
    clearAdminTokenCookie();
    router.push('/admin/login');
  };

  return (
    <div className="shrink-0 border-t border-gray-100 p-2 space-y-1">
      {/* User profile row */}
      <div className="flex items-center gap-2 p-2 rounded-lg">
        <span className="shrink-0 text-orange-400">
          <UserCircle size={22} />
        </span>
        {isOpen && (
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-gray-800 truncate m-0">
              {user?.name ?? 'Admin User'}
            </p>
            <p className="text-xs text-gray-400 truncate m-0">
              {user?.name ?? 'Administrator'}
            </p>
          </div>
        )}
      </div>

      {/* Logout */}
      <button
        onClick={handleLogout}
        aria-label="Sign out"
        className="w-full flex items-center gap-3 px-2 py-2 rounded-lg transition-colors text-left text-gray-500 hover:bg-red-50 hover:text-red-500"
      >
        <span className="shrink-0"><LogOut size={18} /></span>
        {isOpen && (
          <span className="text-sm font-semibold">Sign Out</span>
        )}
      </button>
    </div>
  );
}
