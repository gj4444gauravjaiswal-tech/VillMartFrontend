import React, { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  CheckCircle2,
  ChevronRight,
  Heart,
  ShieldCheck,
  Star,
  Store,
  Truck,
  Zap,
} from "lucide-react";
import { useStore } from "@/Core/Context/StoreContext";
import {
  Badge,
  Button,
  EmptyState,
  ProductCard,
  QuantityStepper,
} from "@/Shared";
import "./ProductDetailPage.scss";

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const {
    products,
    catalogLoading,
    getCartQuantity,
    addToCart,
    incrementCartItem,
    decrementCartItem,
    toggleWishlist,
    isInWishlist,
    selectedHub,
  } = useStore();

  const product = useMemo(
    () => products.find((p) => p.slug === slug),
    [products, slug],
  );

  const [selectedVariantId, setSelectedVariantId] = useState(
    () => product?.variants[0]?.id ?? "",
  );

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto py-16 px-4">
        <EmptyState
          icon={<Zap className="w-8 h-8" />}
          title={catalogLoading ? "Loading product…" : "Product not found"}
          description={catalogLoading ? "Fetching latest price & stock from store." : "This item may have moved or is currently out of rotation."}
          action={
            <Link to="/shop">
              <Button>Return to Shop</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const qty = getCartQuantity(product.id, activeVariant.id);
  const wishlisted = isInWishlist(product.id);
  const displayPrice = activeVariant.price;
  const displayOldPrice = activeVariant.oldPrice ?? product.oldPrice;

  const relatedProducts = products.filter(
    (p) => p.categorySlug === product.categorySlug && p.id !== product.id,
  ).slice(0, 4);

  return (
    <div className="bg-slate-50/50 py-8 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto space-y-12">
        <nav className="flex items-center gap-2 text-xs font-semibold text-slate-500 flex-wrap">
          <Link to="/" className="hover:text-lime-700">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to={`/shop/${product.categorySlug}`} className="hover:text-lime-700">
            {product.categoryName}
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link
            to={`/shop/${product.categorySlug}?section=${product.categorySectionSlug}`}
            className="hover:text-lime-700"
          >
            {product.categorySectionName}
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-slate-900 font-bold">{product.title}</span>
        </nav>

        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-5 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          <div className="lg:col-span-6">
            <div className="relative rounded-3xl overflow-hidden bg-slate-50 aspect-square border border-slate-100">
              {product.discountPercent && (
                <span className="absolute top-4 left-4 z-10 bg-red-500 text-white text-xs font-extrabold px-3 py-1 rounded-full">
                  {product.discountPercent}% OFF
                </span>
              )}
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Toggle wishlist"
                className={`absolute top-4 right-4 z-10 w-10 h-10 rounded-full flex items-center justify-center shadow-md cursor-pointer transition ${
                  wishlisted
                    ? "bg-rose-500 text-white"
                    : "bg-white text-slate-600 hover:text-rose-500"
                }`}
              >
                <Heart className={`w-5 h-5 ${wishlisted ? "fill-current" : ""}`} />
              </button>

              <img
                src={product.img}
                alt={product.title}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="lime" icon={<Zap className="w-3 h-3 fill-lime-700" />}>
                  {product.etaMinutes} MINS DELIVERY
                </Badge>
                {product.isOrganic && <Badge variant="emerald">100% ORGANIC</Badge>}
                {product.shopName && (
                  <Badge variant="slate" icon={<Store className="w-3 h-3" />}>
                    Sold by {product.shopName}
                  </Badge>
                )}
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
                {product.title}
              </h1>

              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 text-xs font-bold">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {product.rating.toFixed(1)}
                </span>
                <span className="text-xs text-slate-500 font-medium">
                  {product.reviewCount} verified VillageMart reviews
                </span>
              </div>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {product.description}
              </p>

              <div className="pt-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                  Select Pack Size
                </p>
                <div className="flex flex-wrap gap-3">
                  {product.variants.map((variant) => {
                    const active = variant.id === activeVariant.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariantId(variant.id)}
                        className={`eco-product-detail__variant px-4 py-2.5 rounded-2xl border text-left cursor-pointer ${
                          active
                            ? "eco-product-detail__variant--active border-lime-600"
                            : "border-slate-200 bg-white hover:border-slate-300"
                        }`}
                      >
                        <p className="text-xs font-extrabold text-slate-900">
                          {variant.label}
                        </p>
                        <p className="text-xs font-bold text-lime-700 mt-0.5">
                          ₹{variant.price.toFixed(0)}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-slate-500 font-semibold">
                    MRP (Free delivery above ₹149)
                  </p>
                  <div className="flex items-baseline gap-2.5 mt-0.5">
                    <span className="text-3xl font-extrabold text-slate-900">
                      ₹{displayPrice.toFixed(0)}
                    </span>
                    {displayOldPrice && (
                      <span className="text-sm text-slate-400 line-through">
                        ₹{displayOldPrice.toFixed(0)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="w-full sm:w-44">
                  <QuantityStepper
                    size="md"
                    fullWidth
                    quantity={qty}
                    onAdd={() => addToCart(product.id, activeVariant.id)}
                    onIncrement={() => incrementCartItem(product.id, activeVariant.id)}
                    onDecrement={() => decrementCartItem(product.id, activeVariant.id)}
                  />
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Key Highlights
                </p>
                <ul className="space-y-1.5">
                  {product.highlights.map((h) => (
                    <li
                      key={h}
                      className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-700"
                    >
                      <CheckCircle2 className="w-4 h-4 text-lime-600 shrink-0" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-100 text-xs">
              <div className="flex items-center gap-2.5 text-slate-600">
                <Truck className="w-4 h-4 text-lime-600 shrink-0" />
                <span>From {selectedHub.hubName}</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-600">
                <ShieldCheck className="w-4 h-4 text-lime-600 shrink-0" />
                <span>VillageMart Freshness Guarantee</span>
              </div>
            </div>
          </div>
        </div>

        {relatedProducts.length > 0 && (
          <section>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mb-5">
              More in {product.categoryName}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-5">
              {relatedProducts.map((rel) => (
                <ProductCard key={rel.id} product={rel} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default ProductDetailPage;
