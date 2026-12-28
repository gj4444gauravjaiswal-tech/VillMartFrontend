import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BellRing, Copy, Store, Zap } from "lucide-react";
import { CATALOG_PRODUCTS, STORE_CATEGORIES } from "@/Core/Data/catalog.data";
import type { Product as CatalogProduct } from "@/Core/Data/catalog.data"; // same path catalog.data.ts imports Product from
import { villageMartApi } from "@/Core/Services/villagemart.service";
import { useStore } from "@/Core/Context/StoreContext";
import { useNotifications } from "@/Core/Context/NotificationContext";
import { ProductCard } from "@/Shared";
import "./HomePage.scss";

const GALLERY_IMAGES: string[] = [
  "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=500&q=80",
  "https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=500&q=80",
  "https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?auto=format&fit=crop&w=500&q=80",
  "https://images.unsplash.com/photo-1547514701-42782101795e?auto=format&fit=crop&w=500&q=80",
  "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80",
  "https://images.unsplash.com/photo-1541344999736-83eca272f6fc?auto=format&fit=crop&w=500&q=80",
];

export const HomePage: React.FC = () => {
  const { selectedHub } = useStore();
  const { enableWebPush, channels, permissionStatus, showToast } = useNotifications();
  const [liveBestSellers, setLiveBestSellers] = useState<CatalogProduct[]>([]);

  useEffect(() => {
    let active = true;
    villageMartApi
      .getProducts({ pageNumber: 1, pageSize: 10 })
      .then((res) => {
        if (!active || !res?.data?.length) return;
        setLiveBestSellers(
          res.data.slice(0, 5).map((dto) => ({
            id: dto.numericId,
            publicId: dto.id,
            slug: dto.slug || `prod-${dto.numericId}`,
            title: dto.productTitle || dto.productName,
            brand: dto.brand || dto.shopName || "VillageMart",
            shopkeeperId: dto.shopkeeperId ?? undefined,
            shopName: dto.shopName || undefined,
            categorySlug: (dto.categoryName || "general").toLowerCase().replace(/[^a-z0-9]+/g, "-"),
            categoryName: dto.categoryName || "General",
            categorySectionSlug: (dto.catSectionName || dto.catSectionTitle || "featured")
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-"),
            categorySectionName: dto.catSectionName || dto.catSectionTitle || "Featured",
            price: dto.price,
            oldPrice: dto.oldPrice ?? null,
            discountPercent: dto.discountPercent ?? null,
            rating: dto.rating || 4.8,
            reviewCount: dto.reviewCount || 12,
            unit: dto.unit || "1 pack",
            img:
              dto.productImage ||
              "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=500&q=80",
            description: dto.productDesc || dto.productName,
            highlights: ["Fresh Stock", `${dto.etaMinutes || 12} Min Delivery`],
            inStock: dto.stockQuantity > 0,
            isOrganic: dto.isOrganic,
            isBestSeller: dto.isBestSeller,
            isTrending: dto.isTrending,
            etaMinutes: dto.etaMinutes || 12,
            variants: [{ id: `${dto.id}-default`, label: dto.unit || "1 pack", price: dto.price }],
          })),
        );
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const bestSellers =
    liveBestSellers.length > 0
      ? liveBestSellers
      : CATALOG_PRODUCTS.filter((p) => p.isBestSeller).slice(0, 5);
  const flashDeals = CATALOG_PRODUCTS.filter((p) => (p.discountPercent ?? 0) >= 15).slice(0, 5);

  const copyCoupon = () => {
    navigator.clipboard?.writeText("VILLAGE20").catch(() => {});
    showToast({
      title: "Coupon Copied: VILLAGE20",
      body: "Apply VILLAGE20 in your basket for 20% off orders above ₹149!",
      variant: "success",
    });
  };

  return (
    <div className="eco-home">
      {/* 1. Blinkit-Style Hero Banner */}
      <section className="eco-home__hero py-12 sm:py-18 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 items-center gap-10">
          <div className="space-y-5 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold tracking-wider uppercase text-lime-900 bg-white/90 px-4 py-1.5 rounded-full shadow-xs">
              <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span>VillageMart • {selectedHub.etaMinutes} Min Delivery • Free Above ₹149</span>
            </div>

            <h1 className="text-4xl sm:text-5xl xl:text-6xl font-extrabold text-slate-900 leading-tight">
              Your Local Shops & Fresh Mart <br />
              <span className="text-lime-700">In {selectedHub.etaMinutes} Minutes</span>
            </h1>

            <p className="text-slate-700 text-base sm:text-lg max-w-lg mx-auto lg:mx-0">
              Shop fresh fruits, A2 dairy, pantry staples & daily essentials from verified
              local shopkeepers, dispatched from <strong>{selectedHub.hubName}</strong>.
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-3">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 bg-lime-600 hover:bg-lime-700 text-white font-bold text-sm px-7 py-3.5 rounded-full shadow-lg shadow-lime-600/25 transition-all hover:-translate-y-0.5"
              >
                <span>SHOP EXPRESS</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                to="/become-seller"
                className="inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-500 text-slate-900 font-extrabold text-sm px-6 py-3.5 rounded-full shadow-sm transition"
              >
                <Store className="w-4 h-4" />
                <span>Sell on VillageMart</span>
              </Link>

              {(!channels.webPush || permissionStatus !== "granted") && (
                <button
                  type="button"
                  onClick={() => void enableWebPush()}
                  className="inline-flex items-center gap-2 bg-white/90 hover:bg-white text-slate-800 font-bold text-sm px-5 py-3.5 rounded-full border border-lime-300 shadow-xs transition cursor-pointer"
                >
                  <BellRing className="w-4 h-4 text-lime-700" />
                  <span>Live Alerts</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex justify-center">
            <img
              src="https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=900&q=85"
              alt="VillageMart Fresh Groceries"
              className="w-full max-w-md sm:max-w-lg rounded-3xl shadow-2xl object-cover aspect-[4/3]"
            />
          </div>
        </div>
      </section>

      {/* 2. Service Guarantees Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-8 relative z-10">
        <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-5 sm:p-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { icon: "⚡", title: "10-Minute Delivery", desc: "Hyperlocal dark stores & shops" },
            { icon: "🚚", title: "Free Delivery ₹149+", desc: "Only ₹20 delivery fee below ₹149" },
            { icon: "💳", title: "Razorpay & COD", desc: "UPI, Cards, Wallets & Cash" },
            { icon: "🔔", title: "Live Web & Mobile Alerts", desc: "Instant rider & shop updates" },
          ].map((item) => (
            <div key={item.title} className="flex items-center gap-4">
              <span className="text-2xl bg-lime-50 w-12 h-12 rounded-2xl flex items-center justify-center shrink-0">
                {item.icon}
              </span>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">{item.title}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Shop By Category */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-lime-600 font-bold text-xs uppercase tracking-wider">Instant Aisles</p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Shop By Category
            </h2>
          </div>
          <Link to="/shop" className="text-xs sm:text-sm font-bold text-lime-700 hover:underline flex items-center gap-1">
            See all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3.5 sm:gap-4">
          {STORE_CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              to={`/shop/${cat.slug}`}
              className="eco-home__collection-card group flex flex-col items-center text-center"
            >
              <div className={`${cat.bgClass} w-full aspect-square rounded-2xl overflow-hidden p-2 shadow-2xs`}>
                <img
                  src={cat.img}
                  alt={cat.name}
                  className="w-full h-full object-cover rounded-xl group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <span className="mt-2 text-xs font-bold text-slate-800 group-hover:text-lime-700 leading-tight">
                {cat.shortName}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Best Sellers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-14">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-lime-600 font-bold text-xs uppercase tracking-wider">Top Rated</p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">Best Sellers</h2>
          </div>
          <Link to="/shop" className="text-xs sm:text-sm font-bold text-lime-700 hover:underline flex items-center gap-1">
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
          {bestSellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 5. Multi-Vendor & Promo Banner */}
      <section className="eco-home__promo py-14 sm:py-18 px-4 sm:px-6 my-2">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 items-center gap-10">
          <div className="space-y-4 text-white text-center lg:text-left">
            <span className="inline-block text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-white/20">
              VillageMart Offer • Free Delivery Above ₹149
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold leading-tight">
              Fresh Groceries & <br />
              Local Store Brands
            </h2>
            <p className="text-teal-50 text-sm sm:text-base max-w-md mx-auto lg:mx-0">
              Order from multiple verified shopkeepers on one platform or register your own
              store to reach thousands of customers in 10 minutes.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-3">
              <Link
                to="/shop/juices-beverages"
                className="inline-block bg-white text-teal-900 hover:bg-teal-50 font-bold text-xs uppercase tracking-wider px-7 py-3.5 rounded-full shadow-md transition"
              >
                Shop Juices
              </Link>
              <button
                type="button"
                onClick={copyCoupon}
                className="inline-flex items-center gap-2 border border-white/50 bg-white/10 hover:bg-white/20 text-white font-bold text-xs px-5 py-3.5 rounded-full cursor-pointer transition"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Code: VILLAGE20</span>
              </button>
            </div>
          </div>

          <div className="flex justify-center">
            <img
              src="https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=800&q=80"
              alt="VillageMart Cold-Pressed Juices"
              className="w-full max-w-md rounded-3xl shadow-xl object-cover aspect-[4/3]"
            />
          </div>
        </div>
      </section>

      {/* 6. Flash Deals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-red-500 font-bold text-xs uppercase tracking-wider">Up To 25% Off</p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Flash Deals Near You
            </h2>
          </div>
          <Link to="/shop?filter=deals" className="text-xs sm:text-sm font-bold text-lime-700 hover:underline flex items-center gap-1">
            All deals <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
          {flashDeals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 7. Category Sections Directory & Gallery */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16 space-y-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {STORE_CATEGORIES.slice(0, 6).map((cat) => (
            <div
              key={cat.slug}
              className="bg-white rounded-2xl border border-slate-100 p-5 flex items-center gap-5 hover:shadow-md transition"
            >
              <img
                src={cat.img}
                alt={cat.name}
                className="w-24 h-24 rounded-xl object-cover shrink-0 bg-slate-50"
              />
              <div>
                <Link
                  to={`/shop/${cat.slug}`}
                  className="font-bold text-slate-900 hover:text-lime-700 text-base block mb-2"
                >
                  {cat.name}
                </Link>
                <ul className="space-y-1 text-xs text-slate-500">
                  {cat.sections.map((sec) => (
                    <li key={sec.slug}>
                      <Link
                        to={`/shop/${cat.slug}?section=${sec.slug}`}
                        className="hover:text-lime-600 transition"
                      >
                        {sec.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {GALLERY_IMAGES.map((src, idx) => (
            <div key={idx} className="rounded-2xl overflow-hidden aspect-square group shadow-sm">
              <img
                src={src}
                alt={`VillageMart gallery ${idx + 1}`}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default HomePage;
