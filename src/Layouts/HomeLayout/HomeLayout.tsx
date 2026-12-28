import React, { useMemo, useState } from "react";
import { NavLink, Link, Outlet, useNavigate } from "react-router-dom";
import {
  Bell,
  ChevronDown,
  Heart,
  MapPin,
  Menu,
  Package,
  Search,
  ShoppingBag,
  Store,
  User,
  X,
  Zap,
  ArrowRight,
} from "lucide-react";
import { useAuth } from "@/Core/Context/useAuth";
import { useStore } from "@/Core/Context/StoreContext";
import { useNotifications } from "@/Core/Context/NotificationContext";
import { CATALOG_PRODUCTS } from "@/Core/Data/catalog.data";
import { dashboardPathFor } from "@/Core/Utils/role.util";
import {
  CartDrawer,
  FORM_SCHEMAS,
  LocationModal,
  NotificationCenter,
  useForm,
} from "@/Shared";
import "./HomeLayout.scss";

export const HomeLayout: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const {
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

  const newsletterForm = useForm({
    initialValues: { email: "" },
    schema: FORM_SCHEMAS.newsletter,
  });

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return CATALOG_PRODUCTS.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        p.categorySectionName.toLowerCase().includes(q),
    ).slice(0, 5);
  }, [searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchFocused(false);
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
  };

  const handleNewsletter = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newsletterForm.validateAll()) return;
    showToast({
      title: "Newsletter Subscribed",
      body: `${newsletterForm.values.email} will receive VillageMart weekly deals & coupons!`,
      variant: "success",
    });
    newsletterForm.resetForm();
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="eco-layout min-h-screen flex flex-col">
      {/* Top Blinkit-Style Quick-Commerce Promo Strip */}
      <div className="eco-layout__topbar text-white text-[11px] sm:text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <p className="flex items-center gap-1.5 font-semibold truncate">
            <Zap className="w-3.5 h-3.5 text-amber-300 fill-amber-300 shrink-0" />
            <span>
              VillageMart Express in <strong>{selectedHub.etaMinutes} mins</strong> • FREE
              delivery above <strong>₹149</strong> (₹20 below ₹149) • Code{" "}
              <strong>VILLAGE20</strong>
            </span>
          </p>
          <div className="hidden sm:flex items-center gap-4 text-lime-100 font-medium shrink-0">
            <Link to="/become-seller" className="hover:text-white transition flex items-center gap-1">
              <Store className="w-3.5 h-3.5" />
              <span>Sell on VillageMart</span>
            </Link>
            <Link to="/orders" className="hover:text-white transition">
              Track Order
            </Link>
            <Link to="/contact" className="hover:text-white transition">
              24/7 Help
            </Link>
          </div>
        </div>
      </div>

      {/* Main Sticky Quick-Commerce Navbar */}
      <header className="eco-layout__header sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-3 lg:gap-5">
          {/* Logo + Delivery Location Selector */}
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
          <div className="hidden lg:block relative flex-1 max-w-md">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder='Search "atta", "A2 milk", "apples", "juices"...'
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
                      <img
                        src={product.img}
                        alt={product.title}
                        className="w-10 h-10 rounded-lg object-cover shrink-0"
                      />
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
                          body: `${product.title} added for ${product.etaMinutes}-min delivery`,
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

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-5 text-sm font-semibold">
            <NavLink to="/" end className="eco-layout__navlink">
              Home
            </NavLink>
            <NavLink to="/shop" className="eco-layout__navlink">
              Shop
            </NavLink>
            <NavLink to="/orders" className="eco-layout__navlink">
              Orders
            </NavLink>
            <NavLink to="/become-seller" className="eco-layout__navlink">
              Sell
            </NavLink>
            <NavLink to="/contact" className="eco-layout__navlink">
              Support
            </NavLink>
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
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

            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              aria-label="Open shopping basket"
              className="flex items-center gap-2 px-3 py-2 rounded-xl bg-lime-600 hover:bg-lime-700 text-white transition cursor-pointer shadow-xs"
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

            <Link
              to={isAuthenticated ? dashboardPathFor(user?.role) : "/login"}
              aria-label="Account"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 hover:border-lime-600 text-xs font-bold text-slate-700 hover:text-lime-700 transition"
            >
              <User className="w-4 h-4" />
              <span>
                {isAuthenticated
                  ? `${user?.fullName?.split(" ")[0] || "Account"} (${user?.role})`
                  : "Login"}
              </span>
            </Link>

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
              Shop All Categories
            </NavLink>
            <NavLink to="/orders" onClick={() => setMobileMenuOpen(false)} className="eco-layout__navlink flex items-center gap-2">
              <Package className="w-4 h-4" />
              <span>My Orders & Tracking</span>
            </NavLink>
            <NavLink to="/become-seller" onClick={() => setMobileMenuOpen(false)} className="eco-layout__navlink flex items-center gap-2">
              <Store className="w-4 h-4" />
              <span>Sell on VillageMart (Shopkeeper)</span>
            </NavLink>
            <NavLink to="/wishlist" onClick={() => setMobileMenuOpen(false)} className="eco-layout__navlink">
              Wishlist ({wishlist.length})
            </NavLink>
            <NavLink to="/about" onClick={() => setMobileMenuOpen(false)} className="eco-layout__navlink">
              About Us
            </NavLink>
            <NavLink to="/contact" onClick={() => setMobileMenuOpen(false)} className="eco-layout__navlink">
              Contact Us
            </NavLink>
            <Link
              to={isAuthenticated ? dashboardPathFor(user?.role) : "/login"}
              onClick={() => setMobileMenuOpen(false)}
              className="pt-2 border-t border-slate-100 font-bold text-lime-700"
            >
              {isAuthenticated ? `My ${user?.role} Dashboard` : "Sign In / Register"}
            </Link>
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

      {/* Newsletter Banner */}
      <section className="eco-layout__newsletter py-10 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="text-center lg:text-left text-white">
            <h3 className="text-2xl font-bold tracking-tight">
              Get VillageMart Flash Deals & Coupon Codes
            </h3>
            <p className="text-lime-100 text-sm mt-1">
              Free delivery above ₹149 • 10-minute doorstep delivery from local trusted shops.
            </p>
          </div>

          <form onSubmit={handleNewsletter} noValidate className="w-full max-w-md space-y-1.5">
            <div className="flex rounded-full overflow-hidden shadow-md bg-white p-1">
              <input
                type="email"
                name="email"
                value={newsletterForm.values.email}
                onChange={newsletterForm.handleChange}
                onBlur={newsletterForm.handleBlur}
                placeholder="Your email address..."
                className="flex-grow px-5 py-2.5 text-sm text-slate-800 focus:outline-none"
              />
              <button
                type="submit"
                className="bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold px-6 py-2.5 rounded-full transition cursor-pointer shrink-0"
              >
                Subscribe
              </button>
            </div>
            {newsletterForm.errors.email && (
              <p className="text-xs font-semibold text-amber-100 px-4">
                {newsletterForm.errors.email}
              </p>
            )}
          </form>
        </div>
      </section>

      {/* Main Footer */}
      <footer className="bg-white border-t border-slate-100 text-slate-600 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 border-b border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-full bg-lime-50 text-lime-600 flex items-center justify-center shrink-0">
              📍
            </div>
            <div>
              <p className="font-bold text-slate-800 text-sm">
                {selectedHub.hubName} • {selectedHub.area}
              </p>
              <p className="text-xs text-slate-400">
                10-Minute Hyperlocal Multi-Vendor Fulfillment
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-full bg-lime-50 text-lime-600 flex items-center justify-center shrink-0">
              ✉️
            </div>
            <div>
              <p className="font-bold text-slate-800 text-sm">support@villagemart.in</p>
              <p className="text-xs text-slate-400">24/7 Orders & Partner Support</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-full bg-lime-50 text-lime-600 flex items-center justify-center shrink-0">
              📞
            </div>
            <div>
              <p className="font-bold text-slate-800 text-sm">+91 1800-202-1490</p>
              <p className="text-xs text-slate-400">Free delivery above ₹149 • ₹20 below ₹149</p>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-2 md:grid-cols-4 gap-8 text-sm">
          <div>
            <h4 className="font-bold text-slate-900 mb-4 pb-2 border-b border-slate-100">
              VillageMart
            </h4>
            <ul className="space-y-2.5 text-slate-500">
              <li><Link to="/shop" className="hover:text-lime-600 transition">Express Shop</Link></li>
              <li><Link to="/about" className="hover:text-lime-600 transition">About Us</Link></li>
              <li><Link to="/orders" className="hover:text-lime-600 transition">Live Order Tracking</Link></li>
              <li><Link to="/contact" className="hover:text-lime-600 transition">Contact Us</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-slate-900 mb-4 pb-2 border-b border-slate-100">
              Partner Portals
            </h4>
            <ul className="space-y-2.5 text-slate-500">
              <li><Link to="/become-seller" className="hover:text-lime-600 transition">Register Your Shop</Link></li>
              <li><Link to="/shopkeeper/dashboard" className="hover:text-lime-600 transition">Shopkeeper Portal</Link></li>
              <li><Link to="/delivery/dashboard" className="hover:text-lime-600 transition">Delivery Partner App</Link></li>
              <li><Link to="/admin/dashboard" className="hover:text-lime-600 transition">Admin Console</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-slate-900 mb-4 pb-2 border-b border-slate-100">
              Customer Account
            </h4>
            <ul className="space-y-2.5 text-slate-500">
              <li><Link to="/user/orders" className="hover:text-lime-600 transition">Order History</Link></li>
              <li><Link to="/user/payments" className="hover:text-lime-600 transition">Payment History</Link></li>
              <li><Link to="/user/profile" className="hover:text-lime-600 transition">Saved Addresses</Link></li>
              <li><Link to="/user/settings" className="hover:text-lime-600 transition">Web & Mobile Alerts</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-slate-900 mb-4 pb-2 border-b border-slate-100">
              Popular Aisles
            </h4>
            <ul className="space-y-2.5 text-slate-500">
              <li><Link to="/shop/fruits-vegetables" className="hover:text-lime-600 transition">Fruits & Vegetables</Link></li>
              <li><Link to="/shop/dairy-bakery" className="hover:text-lime-600 transition">Dairy, Bread & Eggs</Link></li>
              <li><Link to="/shop/juices-beverages" className="hover:text-lime-600 transition">Cold Drinks & Juices</Link></li>
              <li><Link to="/shop/snacks-munchies" className="hover:text-lime-600 transition">Snacks & Munchies</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-100 py-5 px-4 sm:px-6 text-xs text-slate-400">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
            <p>© {new Date().getFullYear()} VillageMart Quick Commerce Pvt. Ltd. All Rights Reserved.</p>
            <div className="flex items-center gap-2 font-bold text-slate-500">
              <span className="px-2 py-1 rounded bg-sky-50 text-sky-700">Razorpay</span>
              <span className="px-2 py-1 rounded bg-slate-100">UPI</span>
              <span className="px-2 py-1 rounded bg-slate-100">Cards</span>
              <span className="px-2 py-1 rounded bg-slate-100">COD</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Scroll to top"
          className="fixed bottom-20 sm:bottom-6 right-4 sm:right-6 z-30 w-10 h-10 rounded-full bg-slate-900 hover:bg-lime-600 text-white shadow-lg flex items-center justify-center transition cursor-pointer"
        >
          ↑
        </button>
      </footer>

      <CartDrawer />
      <LocationModal />
      <NotificationCenter />
    </div>
  );
};

export default HomeLayout;
