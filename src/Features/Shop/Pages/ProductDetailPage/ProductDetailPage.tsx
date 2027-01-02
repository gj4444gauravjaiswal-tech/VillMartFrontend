import React, { useEffect, useMemo, useState } from "react";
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
import { marketplaceService, type SellerOfferDto } from "@/Core/Services/marketplace.service";
import { getErrorMessage } from "@/Core/Utils/error.util";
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
  const [offerState, setOfferState] = useState<{
    productId: number;
    offers: SellerOfferDto[];
    error: string;
  } | null>(null);
  const currentOfferState = offerState?.productId === product?.id ? offerState : null;
  const sellerOffers = currentOfferState?.offers ?? [];
  const offersError = currentOfferState?.error ?? "";
  const offersLoading = Boolean(product && !currentOfferState);

  useEffect(() => {
    if (!product) return;

    let active = true;
    void marketplaceService
      .getProductOffers(product.id)
      .then((response) => {
        const offers = response.data?.data;
        if (!Array.isArray(offers)) {
          throw new Error("The product offers API returned an invalid response.");
        }
        if (active) setOfferState({ productId: product.id, offers, error: "" });
      })
      .catch((error: unknown) => {
        if (active) {
          setOfferState({
            productId: product.id,
            offers: [],
            error: getErrorMessage(error),
          });
        }
      });

    return () => {
      active = false;
    };
  }, [product]);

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

        <section className="space-y-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Offers from nearby sellers
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Current prices and availability from local shops.
            </p>
          </div>
          {offersError ? (
            <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              Seller offers could not be loaded: {offersError}
            </p>
          ) : offersLoading ? (
            <p className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-500">
              Loading seller offers…
            </p>
          ) : sellerOffers.length === 0 ? (
            <p className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-500">
              No additional seller offers are available for this product.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {sellerOffers.map((offer) => (
                <article key={offer.shopProductId} className="rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <Store className="h-4 w-4 text-lime-700" />
                      <h3 className="text-sm font-bold text-slate-900">{offer.shopName}</h3>
                    </div>
                    <span className="text-xs font-semibold text-amber-700">
                      ★ {offer.shopRating.toFixed(1)}
                    </span>
                  </div>
                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="text-lg font-extrabold text-slate-900">
                      ₹{offer.sellingPrice.toFixed(0)}
                    </span>
                    {offer.mrp > offer.sellingPrice && (
                      <span className="text-xs text-slate-400 line-through">₹{offer.mrp.toFixed(0)}</span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {offer.availableQuantity} available · {offer.estimatedMinutes} min · {offer.deliveryModeLabel}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>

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
