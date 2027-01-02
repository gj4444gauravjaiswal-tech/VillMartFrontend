import React, { useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Filter, Layers, Package, Search, SlidersHorizontal, Zap, X } from "lucide-react";
import { useStore } from "@/Core/Context/StoreContext";
import { Button, EmptyState, ProductCard } from "@/Shared";
import { DropdownSelect } from "@/Shared/Components/Forms";
import "./ShopPage.scss";

type SortOption = "featured" | "price_asc" | "price_desc" | "discount" | "rating";

export const ShopPage: React.FC = () => {
  const { category } = useParams<{ category?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { products: allCatalogProducts, categories, selectedHub, catalogLoading, freeDeliveryThreshold } = useStore();

  const initialQuery = searchParams.get("q") || "";
  const initialFilter = searchParams.get("filter") || "";
  const activeSectionSlug = searchParams.get("section") || "";

  const [localSearch, setLocalSearch] = useState(initialQuery);
  const [selectedProductSlug, setSelectedProductSlug] = useState<string>("");
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [onlyOrganic, setOnlyOrganic] = useState(initialFilter === "organic");
  const [onlyDeals, setOnlyDeals] = useState(initialFilter === "deals");

  const activeCategory = categories.find((c) => c.slug === category);

  const availableSections = useMemo(() => {
    const map = new Map<string, string>();
    allCatalogProducts.forEach((p) => {
      if (category && p.categorySlug !== category) return;
      if (p.categorySectionSlug && p.categorySectionName) {
        map.set(p.categorySectionSlug, p.categorySectionName);
      }
    });
    return Array.from(map.entries()).map(([slug, name]) => ({ slug, name }));
  }, [allCatalogProducts, category]);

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
              <span>VillageMart {selectedHub.etaMinutes}-Min Storefront • Free delivery above ₹{freeDeliveryThreshold}</span>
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
            <DropdownSelect
              ariaLabel="Filter by specific product"
              value={selectedProductSlug}
              onValueChange={setSelectedProductSlug}
              options={[
                { label: `All Products (${availableProductChoices.length})`, value: "" },
                ...availableProductChoices.map((p) => ({ label: p.title, value: p.slug })),
              ]}
              size="compact"
              className="max-w-[190px]"
            />

            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-slate-500" />
              <DropdownSelect
                ariaLabel="Sort products"
                value={sortBy}
                onValueChange={(value) => setSortBy(value as SortOption)}
                options={[
                  { label: "Sort: Featured", value: "featured" },
                  { label: "Price: Low to High", value: "price_asc" },
                  { label: "Price: High to Low", value: "price_desc" },
                  { label: "Biggest Discount", value: "discount" },
                  { label: "Top Rated", value: "rating" },
                ]}
                size="compact"
              />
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
                <span className="text-[10px] opacity-80 ml-2">{allCatalogProducts.length}</span>
              </Link>

              {categories.map((cat) => {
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
                    <span className="relative flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-lime-50 text-lime-700">
                      <Package className="h-4 w-4" />
                      {cat.img && (
                        <img
                          src={cat.img}
                          alt=""
                          className="absolute inset-0 h-full w-full object-cover"
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                        />
                      )}
                    </span>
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
            {catalogLoading && filteredProducts.length === 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="h-64 rounded-2xl bg-slate-200/70 animate-pulse" />
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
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
