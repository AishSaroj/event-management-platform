
import { Search, Bell, Menu } from 'lucide-react';

function Header({
  activePage,
  setMobileMenuOpen,
}) {
  return (
    <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur md:px-8">
      <div className="flex items-center gap-3">
        <button
          onClick={() => setMobileMenuOpen(true)}
          className="text-slate-600 md:hidden"
          aria-label="Open menu"
        >
          <Menu size={23} />
        </button>

        <div>
          <h2 className="text-lg font-bold">
            {activePage}
          </h2>

          <p className="hidden text-xs text-slate-400 sm:block">
            Manage your organization and events
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 md:flex">
          <Search size={17} className="text-slate-400" />

          <input
            type="text"
            placeholder="Search..."
            className="w-36 bg-transparent text-sm outline-none placeholder:text-slate-400"
          />
        </div>

        <button
          className="relative rounded-xl border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-50"
          aria-label="Notifications"
        >
          <Bell size={19} />
        </button>
      </div>
    </header>
  );
}

export default Header;
