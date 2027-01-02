import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Copy, MapPin, Package, Store, Tag, Zap } from "lucide-react";
import { useStore } from "@/Core/Context/StoreContext";
import { useNotifications } from "@/Core/Context/NotificationContext";
import { marketplaceService, type NearbyShopDto } from "@/Core/Services/marketplace.service";
import { getErrorMessage } from "@/Core/Utils/error.util";
import { resolveApiAssetUrl } from "@/Core/Utils/asset.util";
import { portalService, type BannerDto, unwrapItems } from "@/services/portal.service";
import { ProductCard } from "@/Shared";
import "./HomePage.scss";

export const HomePage: React.FC = () => {
  const {
    products,
    categories,
    coupons,
    catalogLoading,
    catalogError,
    freeDeliveryThreshold,
    deliveryFeeRate,
    selectedHub,
    refreshCatalog,
  } = useStore();
  const { showToast } = useNotifications();
  const [nearbyShops, setNearbyShops] = useState<NearbyShopDto[]>([]);
  const [banners, setBanners] = useState<BannerDto[]>([]);
  const [bannerError, setBannerError] = useState("");

  useEffect(() => {
    let active = true;
    portalService
      .getCommonBanners()
      .then((res) => {
        if (active) setBanners(unwrapItems<BannerDto>(res.data));
      })
      .catch((err: unknown) => {
        if (active) setBannerError(getErrorMessage(err));
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    marketplaceService
      .getNearbyShops()
      .then((res) => {
        if (!active) return;
        const list = res.data?.data;
        setNearbyShops(Array.isArray(list) ? list.slice(0, 4) : []);
      })
      .catch(() => {
        if (active) setNearbyShops([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const bestSellers = useMemo(() => {
    const flagged = products.filter((p) => p.isBestSeller || p.isTrending);
    return (flagged.length > 0 ? flagged : products).slice(0, 5);
  }, [products]);

  const flashDeals = useMemo(() => {
    return products
      .filter((p) => (p.discountPercent ?? 0) > 0 || (p.oldPrice != null && p.oldPrice > p.price))
      .slice(0, 5);
  }, [products]);

  const featuredCoupon = coupons[0] ?? null;

  const copyCoupon = (code: string, title: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    showToast({
      title: `Coupon Copied: ${code}`,
      body: title || `Apply ${code} at checkout!`,
      variant: "success",
    });
  };

  return (
    <div className="eco-home bg-slate-50/40">
      {/* Compact Blinkit-style Express Hero */}
      <section className="eco-home__hero py-8 sm:py-12 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="space-y-4 text-center lg:text-left max-w-xl">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold tracking-wide text-lime-900 bg-white/95 px-3.5 py-1.5 rounded-full shadow-2xs">
              <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span>
                Delivery in {selectedHub.etaMinutes} mins • Free above ₹{freeDeliveryThreshold}
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 leading-tight">
              Daily essentials, delivered <span className="text-lime-700">in minutes</span>
            </h1>

            <p className="text-slate-700 text-sm sm:text-base">
              Fresh groceries & essentials straight from verified local shops near you.
              Only ₹{deliveryFeeRate} delivery fee on orders below ₹{freeDeliveryThreshold}.
            </p>

            <div className="pt-1 flex flex-wrap items-center justify-center lg:justify-start gap-3">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 bg-lime-600 hover:bg-lime-700 text-white font-bold text-sm px-6 py-3 rounded-xl shadow-md shadow-lime-600/20 transition"
              >
                <span>Shop Now</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/nearby-shops"
                className="inline-flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-800 font-bold text-sm px-5 py-3 rounded-xl border border-slate-200 transition"
              >
                <MapPin className="w-4 h-4 text-lime-700" />
                <span>Nearby Shops</span>
              </Link>
            </div>
          </div>

          {featuredCoupon && (
            <div className="w-full max-w-sm rounded-3xl bg-white/95 border border-lime-200 p-5 shadow-lg space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-lime-700 bg-lime-100 px-2.5 py-1 rounded-full">
                  <Tag className="w-3 h-3" /> Live Offer
                </span>
                <span className="text-xs font-bold text-slate-500">
                  Min ₹{featuredCoupon.minOrder}
                </span>
              </div>
              <p className="text-lg font-extrabold text-slate-900">{featuredCoupon.title}</p>
              {featuredCoupon.description && (
                <p className="text-xs text-slate-600">{featuredCoupon.description}</p>
              )}
              <button
                type="button"
                onClick={() => copyCoupon(featuredCoupon.code, featuredCoupon.title)}
                className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-lime-600 hover:bg-lime-700 text-white text-xs font-extrabold cursor-pointer transition"
              >
                <span>Use Code: {featuredCoupon.code}</span>
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </section>

      {bannerError && (
        <div role="alert" className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 text-sm text-rose-700">
          Promotional banners could not be loaded: {bannerError}
        </div>
      )}
      {banners.length > 0 && (
        <section aria-label="Promotions" className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {banners.slice(0, 3).map((banner, index) => {
              const matchingCategory = categories.find(
                (category) =>
                  category.name.trim().toLowerCase() === banner.title?.trim().toLowerCase(),
              );
              const configuredLink = banner.linkUrl?.trim();
              const genericShopLink =
                !configuredLink || configuredLink === "/shop" || configuredLink === "/shop/";
              const href =
                matchingCategory && genericShopLink
                  ? `/shop/${matchingCategory.slug}`
                  : configuredLink || "/shop";
              const cardClassName =
                "relative flex min-h-44 items-end overflow-hidden rounded-2xl bg-gradient-to-r from-lime-700 to-emerald-600 p-5 text-white shadow-sm";
              const content = (
                <>
                  {banner.imageUrl && (
                    <img
                      src={resolveApiAssetUrl(banner.imageUrl)}
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover"
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
                  <div className="relative z-10">
                    {banner.badgeText && (
                      <span className="mb-2 inline-block rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-bold">
                        {banner.badgeText}
                      </span>
                    )}
                    {banner.title && <h2 className="text-lg font-extrabold">{banner.title}</h2>}
                    {banner.subtitle && <p className="mt-1 text-sm text-white/90">{banner.subtitle}</p>}
                  </div>
                </>
              );

              return href.startsWith("/") && !href.startsWith("//") ? (
                <Link key={banner.id ?? index} to={href} className={cardClassName}>
                  {content}
                </Link>
              ) : (
                <a key={banner.id ?? index} href={href} className={cardClassName}>
                  {content}
                </a>
              );
            })}
          </div>
        </section>
      )}

      {catalogError && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
          <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-900">
            <span className="font-semibold">{catalogError}</span>
            <button
              type="button"
              onClick={() => void refreshCatalog()}
              className="px-3 py-1.5 rounded-lg bg-amber-600 text-white font-bold cursor-pointer"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Shop By Category (live API) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex items-end justify-between gap-4 mb-6">
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Shop by Category
          </h2>
          <Link
            to="/shop"
            className="text-xs sm:text-sm font-bold text-lime-700 hover:underline flex items-center gap-1"
          >
            See all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {catalogLoading && categories.length === 0 ? (
          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-8 gap-3.5">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="aspect-square rounded-2xl bg-slate-200/70 animate-pulse" />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-100 p-8 text-center text-sm text-slate-500">
            No categories available yet. Add categories from the Admin console.
          </div>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-8 gap-3.5 sm:gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.id ?? cat.slug}
                to={`/shop/${cat.slug}`}
                className="eco-home__collection-card group flex flex-col items-center text-center"
              >
                <div
                  className={`${cat.bgClass} relative w-full aspect-square rounded-2xl overflow-hidden p-2 shadow-2xs flex items-center justify-center`}
                >
                  <Package className="w-8 h-8 text-slate-500" />
                  {cat.img && (
                    <img
                      src={cat.img}
                      alt={cat.name}
                      className="absolute inset-0 z-10 w-full h-full object-cover rounded-xl group-hover:scale-105 transition-transform duration-300"
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                    />
                  )}
                </div>
                <span className="mt-2 text-xs font-bold text-slate-800 group-hover:text-lime-700 leading-tight line-clamp-2">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Best Sellers (live API) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-10">
        <div className="flex items-end justify-between gap-4 mb-6">
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Popular Near You
          </h2>
          <Link
            to="/shop"
            className="text-xs sm:text-sm font-bold text-lime-700 hover:underline flex items-center gap-1"
          >
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {catalogLoading && products.length === 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-64 rounded-2xl bg-slate-200/70 animate-pulse" />
            ))}
          </div>
        ) : bestSellers.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-100 p-8 text-center text-sm text-slate-500">
            No products listed yet. Products added by sellers will appear here automatically.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
            {bestSellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Flash Deals (live API — only shown when discounted products exist) */}
      {flashDeals.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-10">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-red-500 font-bold text-xs uppercase tracking-wider">Limited Offers</p>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">Deals & Discounts</h2>
            </div>
            <Link
              to="/shop?filter=deals"
              className="text-xs sm:text-sm font-bold text-lime-700 hover:underline flex items-center gap-1"
            >
              All deals <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
            {flashDeals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Nearby Verified Shops (live API — only shown when shops exist) */}
      {nearbyShops.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-14">
          <div className="flex items-end justify-between gap-4 mb-6">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Nearby Local Shops
            </h2>
            <Link
              to="/nearby-shops"
              className="text-xs sm:text-sm font-bold text-lime-700 hover:underline flex items-center gap-1"
            >
              Explore all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {nearbyShops.map((shop) => (
              <div
                key={shop.shopkeeperId}
                className="bg-white rounded-2xl border border-slate-100 p-4 shadow-2xs hover:shadow-md transition flex items-start gap-3"
              >
                <div className="w-11 h-11 rounded-xl bg-lime-100 text-lime-700 flex items-center justify-center shrink-0">
                  <Store className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-extrabold text-slate-900 truncate">{shop.shopName}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{shop.deliveryModeLabel}</p>
                  <div className="flex items-center gap-2 mt-2 text-[11px] font-bold">
                    <span className="text-lime-700 bg-lime-50 px-2 py-0.5 rounded-full">
                      {shop.estimatedMinutes} mins
                    </span>
                    <span className="text-slate-500">{shop.distanceKm.toFixed(1)} km</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default HomePage;
