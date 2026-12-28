import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Filter, Layers, Search, SlidersHorizontal, Zap, X } from "lucide-react";
import { CATALOG_PRODUCTS, STORE_CATEGORIES } from "@/Core/Data/catalog.data";
import type { Product as CatalogProduct } from "@/Core/Data/catalog.data";
import { villageMartApi, type ApiProductDto } from "@/Core/Services/villagemart.service";
import { useStore } from "@/Core/Context/StoreContext";
import { Button, EmptyState, ProductCard } from "@/Shared";
import "./ShopPage.scss";

function mapApiProduct(dto: ApiProductDto): CatalogProduct {
  const catSlug = (dto.categoryName || "general")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  const secSlug = (dto.catSectionName || dto.catSectionTitle || "featured")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return {
    id: dto.numericId,
    slug: dto.slug || `prod-${dto.numericId}`,
    title: dto.productTitle || dto.productName,
    brand: dto.brand || dto.shopName || "VillageMart",
    shopkeeperId: dto.shopkeeperId ?? undefined,
    shopName: dto.shopName || undefined,
    categorySlug: catSlug,
    categoryName: dto.categoryName || "General",
    categorySectionSlug: secSlug,
    categorySectionName: dto.catSectionName || dto.catSectionTitle || "Featured",
    price: dto.price,
    oldPrice: dto.oldPrice ?? null,
    discountPercent: dto.discountPercent ?? null,

    rating: dto.rating || 4.8,
    reviewCount: dto.reviewCount || 12,
    unit: dto.unit || "1 pack",
    img: dto.productImage || "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=500&q=80",
    description: dto.productDesc || dto.productName,
    highlights: ["Fresh Stock", `${dto.etaMinutes || 12} Min Delivery`],
    inStock: dto.stockQuantity > 0,
    isOrganic: dto.isOrganic,
    isBestSeller: dto.isBestSeller,
    isTrending: dto.isTrending,
    etaMinutes: dto.etaMinutes || 12,
    variants: [{ id: `${dto.id}-default`, label: dto.unit || "1 pack", price: dto.price }],
  };
}

type SortOption = "featured" | "price_asc" | "price_desc" | "discount" | "rating";

export const ShopPage: React.FC = () => {
  const { category } = useParams<{ category?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { selectedHub } = useStore();

  const initialQuery = searchParams.get("q") || "";
  const initialFilter = searchParams.get("filter") || "";
  const activeSectionSlug = searchParams.get("section") || "";

  const [localSearch, setLocalSearch] = useState(initialQuery);
  const [selectedProductSlug, setSelectedProductSlug] = useState<string>("");
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [onlyOrganic, setOnlyOrganic] = useState(initialFilter === "organic");
  const [onlyDeals, setOnlyDeals] = useState(initialFilter === "deals");
  const [liveProducts, setLiveProducts] = useState<CatalogProduct[]>([]);

  useEffect(() => {
    let active = true;
    villageMartApi
      .getProducts({ pageNumber: 1, pageSize: 60 })
      .then((res) => {
        if (active && res?.data?.length) {
          setLiveProducts(res.data.map(mapApiProduct));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const allCatalogProducts = useMemo(() => {
    const liveSlugs = new Set(liveProducts.map((p) => p.slug));
    return [...liveProducts, ...CATALOG_PRODUCTS.filter((p) => !liveSlugs.has(p.slug))];
  }, [liveProducts]);

  const activeCategory = STORE_CATEGORIES.find((c) => c.slug === category);

  // CategorySection options dynamically scoped to the selected Category (or all sections)
  const availableSections = useMemo(() => {
    if (activeCategory) return activeCategory.sections;
    return STORE_CATEGORIES.flatMap((c) => c.sections);
  }, [activeCategory]);

  // Product-wise filter options scoped to Category + CategorySection
  const availableProductChoices = useMemo(() => {
    return allCatalogProducts.filter((p) => {
      if (category && p.categorySlug !== category) return false;
      if (activeSectionSlug && p.categorySectionSlug !== activeSectionSlug) return false;
      return true;
    });
  }, [allCatalogProducts, category, activeSectionSlug]);

  const filteredProducts = useMemo(() => {
    const q = (searchParams.get("q") || localSearch).trim().toLowerCase();

    const list = allCatalogProducts.filter((p) => {
      if (category && p.categorySlug !== category) return false;
      if (activeSectionSlug && p.categorySectionSlug !== activeSectionSlug) return false;
      if (selectedProductSlug && p.slug !== selectedProductSlug) return false;
      if (onlyOrganic && !p.isOrganic) return false;
      if (onlyDeals && !p.discountPercent) return false;
      if (
        q &&
        !p.title.toLowerCase().includes(q) &&
        !p.brand.toLowerCase().includes(q) &&
        !p.categoryName.toLowerCase().includes(q) &&
        !p.categorySectionName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case "price_asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price_desc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "discount":
        sorted.sort((a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0));
        break;
      case "rating":
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      default:
        break;
    }
    return sorted;
  }, [
    activeSectionSlug,
    allCatalogProducts,
    category,
    localSearch,
    onlyDeals,
    onlyOrganic,
    searchParams,
    selectedProductSlug,
    sortBy,
  ]);

  const handleSearchInput = (val: string) => {
    setLocalSearch(val);
    const next = new URLSearchParams(searchParams);
    if (val.trim()) next.set("q", val.trim());
    else next.delete("q");
    setSearchParams(next, { replace: true });
  };

  const handleSectionSelect = (secSlug: string) => {
    setSelectedProductSlug("");
    const next = new URLSearchParams(searchParams);
    if (secSlug) next.set("section", secSlug);
    else next.delete("section");
    setSearchParams(next, { replace: true });
  };

  const resetAllFilters = () => {
    setLocalSearch("");
    setSelectedProductSlug("");
    setOnlyOrganic(false);
    setOnlyDeals(false);
    setSortBy("featured");
    setSearchParams({}, { replace: true });
  };

  return (
    <div className="eco-shop bg-slate-50/60 min-h-screen py-8 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Banner */}
        <div className="bg-white rounded-3xl border border-slate-100 p-5 sm:p-7 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-lime-700 bg-lime-100 px-3 py-1 rounded-full mb-2">
              <Zap className="w-3.5 h-3.5 fill-lime-600" />
              <span>VillageMart {selectedHub.etaMinutes}-Min Storefront • Free delivery above ₹149</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {activeCategory ? activeCategory.name : "All Fresh Groceries & Essentials"}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Showing {filteredProducts.length} items from{" "}
              <strong>{selectedHub.hubName}</strong>
              {activeSectionSlug ? ` • Section: ${availableSections.find((s) => s.slug === activeSectionSlug)?.name ?? activeSectionSlug}` : ""}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-56">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={localSearch}
                onChange={(e) => handleSearchInput(e.target.value)}
                placeholder="Search products..."
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-lime-600 focus:bg-white"
              />
            </div>

            {/* Product-wise quick filter dropdown */}
            <select
              aria-label="Filter by specific product"
              value={selectedProductSlug}
              onChange={(e) => setSelectedProductSlug(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-semibold text-slate-700 focus:outline-none focus:border-lime-600 cursor-pointer max-w-[190px]"
            >
              <option value="">All Products ({availableProductChoices.length})</option>
              {availableProductChoices.map((p) => (
                <option key={p.id} value={p.slug}>
                  {p.title}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-slate-500" />
              <select
                aria-label="Sort products"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-semibold text-slate-700 focus:outline-none focus:border-lime-600 cursor-pointer"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="discount">Biggest Discount</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>
          </div>
        </div>

        {/* CategorySection-wise Filter Chips */}
        <div className="bg-white rounded-2xl border border-slate-100 px-4 py-3 flex items-center gap-2 overflow-x-auto">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-700 shrink-0 mr-1">
            <Layers className="w-3.5 h-3.5 text-lime-600" />
            Sections:
          </span>
          <button
            type="button"
            onClick={() => handleSectionSelect("")}
            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
              !activeSectionSlug
                ? "bg-lime-600 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-lime-50"
            }`}
          >
            All Sections
          </button>
          {availableSections.map((sec) => (
            <button
              key={sec.slug}
              type="button"
              onClick={() => handleSectionSelect(sec.slug)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                activeSectionSlug === sec.slug
                  ? "bg-lime-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-lime-50"
              }`}
            >
              {sec.name}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Category & Filter Sidebar */}
          <aside className="eco-shop__sidebar lg:col-span-3 bg-white rounded-3xl border border-slate-100 p-4 sm:p-5 space-y-5 lg:sticky lg:top-24">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <Filter className="w-4 h-4 text-lime-600" />
                Categories & Filters
              </h2>
              {(onlyOrganic || onlyDeals || localSearch || category || activeSectionSlug || selectedProductSlug) && (
                <Link
                  to="/shop"
                  onClick={resetAllFilters}
                  className="text-xs font-bold text-red-600 hover:underline flex items-center gap-0.5"
                >
                  <X className="w-3.5 h-3.5" /> Reset
                </Link>
              )}
            </div>

            <div className="flex lg:flex-col gap-2 overflow-x-auto pb-1 lg:pb-0">
              <Link
                to="/shop"
                onClick={() => setSelectedProductSlug("")}
                className={`eco-shop__cat-pill shrink-0 px-3.5 py-2.5 rounded-xl border text-xs font-bold flex items-center justify-between ${
                  !category
                    ? "eco-shop__cat-pill--active"
                    : "border-slate-100 bg-slate-50 text-slate-700 hover:border-lime-300"
                }`}
              >
                <span>All Categories</span>
                <span className="text-[10px] opacity-80 ml-2">{CATALOG_PRODUCTS.length}</span>
              </Link>

              {STORE_CATEGORIES.map((cat) => {
                const isActive = category === cat.slug;
                return (
                  <Link
                    key={cat.slug}
                    to={`/shop/${cat.slug}`}
                    onClick={() => setSelectedProductSlug("")}
                    className={`eco-shop__cat-pill shrink-0 px-3.5 py-2.5 rounded-xl border text-xs font-bold flex items-center gap-2.5 ${
                      isActive
                        ? "eco-shop__cat-pill--active"
                        : "border-slate-100 bg-slate-50 text-slate-700 hover:border-lime-300"
                    }`}
                  >
                    <img
                      src={cat.img}
                      alt=""
                      className="w-6 h-6 rounded-lg object-cover shrink-0"
                    />
                    <span className="truncate">{cat.name}</span>
                  </Link>
                );
              })}
            </div>

            <div className="pt-3 border-t border-slate-100 space-y-2.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Dietary & Offers
              </p>
              <label className="flex items-center gap-2.5 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyOrganic}
                  onChange={(e) => setOnlyOrganic(e.target.checked)}
                  className="accent-lime-600 w-4 h-4 rounded cursor-pointer"
                />
                <span>100% Certified Organic Only</span>
              </label>
              <label className="flex items-center gap-2.5 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyDeals}
                  onChange={(e) => setOnlyDeals(e.target.checked)}
                  className="accent-lime-600 w-4 h-4 rounded cursor-pointer"
                />
                <span>Flash Deals & Discounts</span>
              </label>
            </div>
          </aside>

          {/* Products Grid */}
          <div className="lg:col-span-9">
            {filteredProducts.length === 0 ? (
              <EmptyState
                icon={<Search className="w-8 h-8" />}
                title="No matching groceries found"
                description="Try clearing your search, category section, or product filter."
                action={
                  <Link to="/shop" onClick={resetAllFilters}>
                    <Button>View All Products</Button>
                  </Link>
                }
              />
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShopPage;
