import React, { useMemo, useState } from "react";
import { NavLink, Link, Outlet, useNavigate } from "react-router-dom";
import {
  Bell,
  ChevronDown,
  Heart,
  LogOut,
  MapPin,
  Menu,
  Package,
  Search,
  ShoppingBag,
  Store,
  User,
  X,
  ArrowRight,
} from "lucide-react";
import { useAuth } from "@/Core/Context/useAuth";
import { useStore } from "@/Core/Context/StoreContext";
import { useNotifications } from "@/Core/Context/NotificationContext";
import { dashboardPathFor } from "@/Core/Utils/role.util";
import {
  CartDrawer,
  LocationModal,
  NotificationCenter,
} from "@/Shared";
import "./HomeLayout.scss";

export const HomeLayout: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading: authLoading, logout } = useAuth();
  const handleLogout = async () => {
    setMobileMenuOpen(false);
    await logout();
    navigate('/login', { replace: true });
  };
  const {
    products,
    selectedHub,
    wishlist,
    cartSummary,
    setCartDrawerOpen,
    setLocationModalOpen,
    addToCart,
  } = useStore();
  const {
    unreadCount,
    setDrawerOpen: setNotificationDrawerOpen,
    showToast,
  } = useNotifications();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.categorySectionName.toLowerCase().includes(q),
      )
      .slice(0, 5);
  }, [products, searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchFocused(false);
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
  };

  const isPrivilegedRole =
    isAuthenticated &&
    (user?.role === "Admin" || user?.role === "Shopkeeper" || user?.role === "DeliveryPartner");

  return (
    <div className="eco-layout min-h-screen flex flex-col">
      {/* Clean Blinkit-style Sticky Header */}
      <header className="eco-layout__header sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-3 lg:gap-5">
          {/* Logo + Location Selector */}
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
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

            <button
              type="button"
              onClick={() => setLocationModalOpen(true)}
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-lime-50/90 hover:bg-lime-100/80 border border-lime-200/80 text-left transition cursor-pointer max-w-[230px]"
            >
              <MapPin className="w-4 h-4 text-lime-700 shrink-0" />
              <div className="min-w-0">
                <p className="text-[11px] font-extrabold text-lime-800 leading-none flex items-center gap-1">
                  <span>Delivery in {selectedHub.etaMinutes} mins</span>
                  <ChevronDown className="w-3 h-3" />
                </p>
                <p className="text-[11px] text-slate-600 font-medium truncate mt-0.5">
                  {selectedHub.area}
                </p>
              </div>
            </button>
          </div>

          {/* Live Global Search Bar (Desktop) */}
          <div className="hidden lg:block relative flex-1 max-w-lg">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder='Search "milk", "apples", "snacks", "atta"...'
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/80 focus:bg-white focus:outline-none focus:border-lime-600 text-sm text-slate-900 placeholder:text-slate-400 transition"
              />
            </form>

            {searchFocused && searchResults.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl shadow-2xl border border-slate-100 p-2 z-50">
                {searchResults.map((product) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between gap-3 p-2 rounded-xl hover:bg-lime-50/70 transition"
                  >
                    <Link
                      to={`/product/${product.slug}`}
                      className="flex items-center gap-3 flex-1 min-w-0"
                    >
                      {product.img ? (
                        <img
                          src={product.img}
                          alt={product.title}
                          className="w-10 h-10 rounded-lg object-cover shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-slate-100 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {product.title}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {product.unit} • ₹{product.price.toFixed(0)}
                        </p>
                      </div>
                    </Link>
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        addToCart(product.id);
                        showToast({
                          title: "Added to Basket",
                          body: `${product.title} added`,
                          variant: "success",
                        });
                      }}
                      className="px-2.5 py-1 rounded-lg bg-lime-600 hover:bg-lime-700 text-white text-[11px] font-bold cursor-pointer shrink-0"
                    >
                      + ADD
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Minimal Role-Aware Navigation */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            {isPrivilegedRole && (
              <Link
                to={dashboardPathFor(user?.role)}
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition"
              >
                <span>{user?.role} Console</span>
              </Link>
            )}

            {isAuthenticated && !isPrivilegedRole && (
              <>
                <Link
                  to="/orders"
                  className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 transition"
                >
                  <Package className="w-4 h-4" />
                  <span>Orders</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setNotificationDrawerOpen(true)}
                  aria-label="Open notifications"
                  className="eco-layout__icon-btn relative p-1.5 cursor-pointer"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="eco-layout__count">{unreadCount}</span>
                  )}
                </button>
              </>
            )}

            {isAuthenticated && !isPrivilegedRole && (
              <Link
                to="/wishlist"
                aria-label="Wishlist"
                className="eco-layout__icon-btn relative p-1.5"
              >
                <Heart className="w-5 h-5" />
                {wishlist.length > 0 && (
                  <span className="eco-layout__count">{wishlist.length}</span>
                )}
              </Link>
            )}

            {authLoading ? (
              <span className="hidden sm:inline-flex items-center px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-400">
                …
              </span>
            ) : isAuthenticated ? (
              <div className="hidden sm:inline-flex items-center gap-2">
                <Link
                  to={dashboardPathFor(user?.role)}
                  aria-label="Account"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 hover:border-lime-600 text-xs font-bold text-slate-700 hover:text-lime-700 transition"
                >
                  <User className="w-4 h-4" />
                  <span>{user?.fullName?.split(" ")[0] || "Account"}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  aria-label="Logout"
                  className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:text-red-600 hover:border-red-200 hover:bg-red-50 transition cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                aria-label="Login"
                className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold text-slate-800 hover:text-lime-700 transition"
              >
                <span>Login</span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              aria-label="Open shopping basket"
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-lime-600 hover:bg-lime-700 text-white transition cursor-pointer shadow-xs"
            >
              <div className="relative">
                <ShoppingBag className="w-4 h-4" />
                {cartSummary.itemCount > 0 && (
                  <span className="absolute -top-2 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-amber-400 text-slate-900 text-[10px] font-extrabold flex items-center justify-center">
                    {cartSummary.itemCount}
                  </span>
                )}
              </div>
              <span className="hidden sm:inline text-xs font-extrabold tabular-nums">
                {cartSummary.itemCount > 0
                  ? `₹${cartSummary.total.toFixed(0)}`
                  : "My Cart"}
              </span>
            </button>

            <button
              type="button"
              aria-label="Toggle Menu"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100 transition cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Location + Search Bar */}
        <div className="lg:hidden border-t border-slate-100 px-4 py-2.5 bg-white/95 flex flex-col sm:flex-row gap-2">
          <button
            type="button"
            onClick={() => setLocationModalOpen(true)}
            className="sm:hidden flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-lime-50 border border-lime-200/70 text-xs"
          >
            <span className="flex items-center gap-1.5 font-bold text-lime-800 truncate">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              {selectedHub.etaMinutes} mins • {selectedHub.area}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-lime-700 shrink-0" />
          </button>

          <form onSubmit={handleSearchSubmit} className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search fruits, dairy, juices, snacks..."
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-lime-600 focus:bg-white"
            />
          </form>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <nav className="md:hidden bg-white border-t border-slate-100 px-5 py-4 flex flex-col gap-3 text-sm font-semibold shadow-lg">
            <NavLink to="/" end onClick={() => setMobileMenuOpen(false)} className="eco-layout__navlink">
              Home
            </NavLink>
            <NavLink to="/shop" onClick={() => setMobileMenuOpen(false)} className="eco-layout__navlink">
              Browse Products
            </NavLink>
            <NavLink to="/nearby-shops" onClick={() => setMobileMenuOpen(false)} className="eco-layout__navlink">
              Nearby Shops
            </NavLink>
            {isAuthenticated ? (
              <>
                <NavLink to="/orders" onClick={() => setMobileMenuOpen(false)} className="eco-layout__navlink flex items-center gap-2">
                  <Package className="w-4 h-4" />
                  <span>My Orders</span>
                </NavLink>
                <Link
                  to={dashboardPathFor(user?.role)}
                  onClick={() => setMobileMenuOpen(false)}
                  className="font-bold text-lime-700 pt-2 border-t border-slate-100"
                >
                  {isPrivilegedRole ? `${user?.role} Console` : "My Account"}
                </Link>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="text-left font-bold text-red-600 flex items-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <NavLink to="/become-seller" onClick={() => setMobileMenuOpen(false)} className="eco-layout__navlink flex items-center gap-2">
                  <Store className="w-4 h-4" />
                  <span>Become a Seller</span>
                </NavLink>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="pt-2 border-t border-slate-100 font-bold text-lime-700"
                >
                  Login / Sign Up
                </Link>
              </>
            )}
          </nav>
        )}
      </header>

      <main className="flex-grow pb-20 sm:pb-0">
        <Outlet />
      </main>

      {/* Blinkit-style Floating Mobile Cart Bar */}
      {cartSummary.itemCount > 0 && (
        <div className="sm:hidden fixed bottom-3 left-3 right-3 z-30">
          <button
            type="button"
            onClick={() => setCartDrawerOpen(true)}
            className="eco-layout__mobile-cart w-full rounded-2xl px-4 py-3 text-white flex items-center justify-between cursor-pointer"
          >
            <div className="text-left">
              <p className="text-xs font-extrabold">
                {cartSummary.itemCount} {cartSummary.itemCount === 1 ? "Item" : "Items"} • ₹
                {cartSummary.total.toFixed(0)}
              </p>
              <p className="text-[10px] text-lime-100">
                {cartSummary.deliveryFee === 0
                  ? `FREE delivery in ${selectedHub.etaMinutes} mins`
                  : `Add ₹${cartSummary.amountForFreeDelivery.toFixed(0)} for FREE delivery`}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-extrabold bg-white/15 px-3 py-1.5 rounded-xl">
              View Cart <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>
        </div>
      )}

      {/* Clean Minimal Footer */}
      <footer className="bg-white border-t border-slate-100 text-slate-600 mt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-2 md:grid-cols-3 gap-8 text-sm">
          <div>
            <h4 className="font-extrabold text-slate-900 mb-3">VillageMart</h4>
            <ul className="space-y-2 text-slate-500 text-xs">
              <li><Link to="/shop" className="hover:text-lime-700">Shop All</Link></li>
              <li><Link to="/nearby-shops" className="hover:text-lime-700">Nearby Shops</Link></li>
              <li><Link to="/about" className="hover:text-lime-700">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-lime-700">Contact & Help</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-extrabold text-slate-900 mb-3">Partners</h4>
            <ul className="space-y-2 text-slate-500 text-xs">
              <li><Link to="/become-seller" className="hover:text-lime-700">Sell on VillageMart</Link></li>
              <li><Link to="/login" className="hover:text-lime-700">Partner Sign In</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-extrabold text-slate-900 mb-3">Payments & Support</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Secure payments via Razorpay, UPI, Cards & Cash on Delivery.
            </p>
            <div className="flex flex-wrap gap-1.5 mt-3 text-[11px] font-bold text-slate-500">
              <span className="px-2 py-1 rounded bg-sky-50 text-sky-700">Razorpay</span>
              <span className="px-2 py-1 rounded bg-slate-100">UPI</span>
              <span className="px-2 py-1 rounded bg-slate-100">COD</span>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-100 py-4 px-4 sm:px-6 text-xs text-slate-400">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
            <p>© {new Date().getFullYear()} VillageMart. All rights reserved.</p>
            <p>Hyperlocal multi-vendor marketplace</p>
          </div>
        </div>
      </footer>

      <CartDrawer />
      <LocationModal />
      <NotificationCenter />
    </div>
  );
};

export default HomeLayout;
