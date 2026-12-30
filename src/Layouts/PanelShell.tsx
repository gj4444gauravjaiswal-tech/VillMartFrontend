import React, { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu, Store, X } from 'lucide-react';
import { useAuth } from '@/Core/Context/useAuth';
import './PanelShell.scss';

export interface PanelNavItem {
  to: string;
  label: string;
  short?: string;
  icon: React.ReactNode;
}

export interface PanelShellProps {
  className: string;
  consoleName: string;
  navTitle: string;
  groups: PanelNavItem[];
  /** Up to four items shown in the phone bottom bar. */
  mobile: PanelNavItem[];
  fallbackName: string;
  badge?: string;
  headerExtra?: React.ReactNode;
  banner?: React.ReactNode;
}

export const PanelShell: React.FC<PanelShellProps> = ({
  className,
  consoleName,
  navTitle,
  groups,
  mobile,
  fallbackName,
  badge,
  headerExtra,
  banner,
}) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const name = user?.fullName || user?.email?.split('@')[0] || fallbackName;
  const initials = name.slice(0, 2).toUpperCase();
  const current = groups.find((i) => pathname.startsWith(i.to))?.label ?? consoleName;

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    setOpen(false);
    try {
      await logout();
    } finally {
      setLoggingOut(false);
      navigate('/login', { replace: true });
    }
  };

  return (
    <div className={`eco-shell ${className}`}>
      {open && <div className="eco-shell__backdrop" onClick={() => setOpen(false)} />}

      <aside className={`eco-shell__sidebar ${open ? 'is-open' : ''}`}>
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100 shrink-0">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-amber-400 text-slate-900 font-black text-xs flex items-center justify-center">
              VM
            </span>
            <span className="leading-none">
              <span className="block text-base font-extrabold tracking-tight text-slate-900">
                Village<span className="text-lime-600">Mart</span>
              </span>
              <span className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1">
                {consoleName}
              </span>
            </span>
          </Link>
          <button type="button" className="eco-shell__icon-btn lg:!hidden" aria-label="Close menu" onClick={() => setOpen(false)}>
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1">
          <p className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">{navTitle}</p>
          {groups.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className={({ isActive }) => `eco-shell__link ${isActive ? 'is-active' : ''}`}
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-slate-100 space-y-1">
          <div className="flex items-center gap-3 p-3 mb-2 rounded-2xl bg-lime-50">
            <span className="eco-shell__avatar">{initials}</span>
            <span className="min-w-0">
              <span className="block text-xs font-bold text-slate-900 truncate">{name}</span>
              <span className="block text-[11px] text-slate-500 truncate">{user?.email}</span>
            </span>
          </div>
          <Link to="/" className="eco-shell__link">
            <Store className="w-5 h-5" />
            <span>Back to Store</span>
          </Link>
          <button
            type="button"
            disabled={loggingOut}
            className="eco-shell__link w-full cursor-pointer !text-red-600 disabled:opacity-60"
            onClick={() => void handleLogout()}
          >
            <LogOut className="w-5 h-5" />
            <span>{loggingOut ? 'Logging out…' : 'Logout'}</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="eco-shell__topbar">
          <div className="flex items-center gap-3 min-w-0">
            <button type="button" className="eco-shell__icon-btn lg:!hidden" aria-label="Open menu" onClick={() => setOpen(true)}>
              <Menu className="w-4 h-4" />
            </button>
            <p className="text-sm sm:text-base font-extrabold text-slate-900 truncate">{current}</p>
          </div>
          <div className="flex items-center gap-2.5">
            {badge && (
              <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-lime-100 text-lime-800">
                <span className="w-1.5 h-1.5 rounded-full bg-lime-600" />
                {badge}
              </span>
            )}
            {headerExtra}
            <span className="eco-shell__avatar" title={name}>
              {initials}
            </span>
          </div>
        </header>

        <main className="eco-shell__main">
          {banner}
          <Outlet />
        </main>
      </div>

      <nav className="eco-shell__bottom" aria-label="Quick navigation">
        {mobile.map((item) => (
          <NavLink key={item.to} to={item.to} className={({ isActive }) => (isActive ? 'is-active' : '')}>
            {item.icon}
            <span>{item.short ?? item.label}</span>
          </NavLink>
        ))}
        <button type="button" onClick={() => setOpen(true)}>
          <Menu className="w-5 h-5" />
          <span>More</span>
        </button>
      </nav>
    </div>
  );
};
