'use client';

type SidebarHeaderProps = {
  isOpen: boolean;
  pageTitle: string;
};

export function SidebarHeader({ isOpen, pageTitle }: SidebarHeaderProps) {
  return (
    <div className="shrink-0 p-3 border-b border-gray-100">
      {isOpen ? (
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-gray-900 to-gray-700 flex items-center justify-center text-white text-[10px] font-bold shrink-0 leading-none">
              BTS
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-gray-900 leading-tight m-0 truncate">
                BTS Jewellery
              </p>
              <p className="text-[10px] text-gray-400 m-0">Admin Panel</p>
            </div>
          </div>

          {pageTitle !== 'Admin Panel' && (
            <p className="mt-2 text-[10px] font-bold uppercase tracking-widest text-orange-500 truncate m-0">
              {pageTitle}
            </p>
          )}
        </div>
      ) : (
        <div className="flex justify-center">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-gray-900 to-gray-700 flex items-center justify-center text-white text-[10px] font-bold leading-none">
            BTS
          </div>
        </div>
      )}
    </div>
  );
}
