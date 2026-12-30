import { useState } from "react";
import { NavLink, Link, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "@/Core/Context/useAuth";
import { dashboardPathFor } from "@/Core/Utils/role.util";
import "./AuthLayout.scss";

export const AuthLayout: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = isAuthenticated && user
    ? [
        { to: "/", label: "Home", end: true },
        { to: dashboardPathFor(user.role), label: "Dashboard", end: false },
      ]
    : [
        { to: "/", label: "Home", end: true },
        { to: "/login", label: "Login", end: false },
        { to: "/register", label: "Register", end: false },
      ];

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="eco-auth-layout min-h-screen w-full flex flex-col m-0 p-0">
      {/* Sleek Full-Width Top Navbar */}
      <header className="eco-auth-layout__header sticky top-0 z-50 w-full h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
        <div className="w-full h-full px-5 sm:px-8 lg:px-12 flex items-center justify-between">
          {/* Brand Logo */}
          <Link
            to="/"
            className="text-xl sm:text-2xl font-extrabold tracking-tight flex items-center shrink-0"
          >
            <span className="px-2 py-0.5 rounded-xl bg-amber-400 text-slate-900 mr-1.5 text-base font-black shadow-2xs">
              VM
            </span>
            <span className="text-slate-900">Village</span>
            <span className="text-lime-600">Mart</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `eco-auth-layout__link py-1 transition-colors ${
                    isActive
                      ? "eco-auth-layout__link--active text-lime-700"
                      : "text-slate-600 hover:text-slate-900"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}

            {isAuthenticated && (
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="ml-2 px-4 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:border-red-200 hover:bg-red-50 hover:text-red-600 transition-all text-xs font-bold cursor-pointer"
              >
                Logout
              </button>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle Menu"
            className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 transition cursor-pointer"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Dropdown Nav */}
        {menuOpen && (
          <div className="md:hidden bg-white border-b border-slate-200 px-6 py-4 flex flex-col gap-3 shadow-lg">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `text-sm font-semibold py-1.5 ${
                    isActive ? "text-lime-600" : "text-slate-700"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            {isAuthenticated && (
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="text-left text-sm font-semibold text-red-600 py-1.5 border-t border-slate-100 mt-1 cursor-pointer"
              >
                Logout
              </button>
            )}
          </div>
        )}
      </header>

      {/* Edge-to-Edge Full Screen Content Area */}
      <main className="flex-1 w-full flex flex-col m-0 p-0">
        <Outlet />
      </main>
    </div>
  );
};

export default AuthLayout;
