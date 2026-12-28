import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Zap, Star, Store } from 'lucide-react';
import type { Product } from '@/Core/Data/catalog.data';
import { useStore } from '@/Core/Context/StoreContext';
import { QuantityStepper } from '@/Shared/Components/QuantityStepper';
import './ProductCard.scss';

export interface ProductCardProps {
  product: Product;
  compact?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, compact = false }) => {
  const {
    getCartQuantity,
    addToCart,
    incrementCartItem,
    decrementCartItem,
    toggleWishlist,
    isInWishlist,
  } = useStore();

  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants[0]?.id ?? '',
  );

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];

  const qty = getCartQuantity(product.id, activeVariant?.id);
  const wishlisted = isInWishlist(product.id);

  const displayPrice = activeVariant?.price ?? product.price;
  const displayOldPrice = activeVariant?.oldPrice ?? product.oldPrice;

  return (
    <article className="eco-product-card bg-white rounded-2xl border border-slate-100 p-3 sm:p-4 flex flex-col justify-between group relative">
      <div>
        <div className="relative rounded-xl overflow-hidden bg-slate-50 aspect-square mb-3">
          {product.discountPercent ? (
            <span className="absolute top-2 left-2 z-10 bg-red-500 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-md shadow-xs">
              {product.discountPercent}% OFF
            </span>
          ) : product.isOrganic ? (
            <span className="absolute top-2 left-2 z-10 bg-lime-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow-xs">
              ORGANIC
            </span>
          ) : null}

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            className={`absolute top-2 right-2 z-10 w-8 h-8 rounded-full flex items-center justify-center transition cursor-pointer shadow-xs ${
              wishlisted
                ? 'bg-rose-500 text-white'
                : 'bg-white/90 text-slate-500 hover:text-rose-500'
            }`}
          >
            <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
          </button>

          <Link to={`/product/${product.slug}`} className="block w-full h-full">
            <img
              src={product.img}
              alt={product.title}
              loading="lazy"
              className="eco-product-card__img w-full h-full object-cover"
            />
          </Link>

          <div className="absolute bottom-2 left-2 z-10 inline-flex items-center gap-1 bg-white/95 backdrop-blur-xs text-slate-800 text-[10px] font-extrabold px-2 py-0.5 rounded-md shadow-xs">
            <Zap className="w-3 h-3 text-lime-600 fill-lime-600" />
            <span>{product.etaMinutes} MINS</span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-1 text-[10px] uppercase tracking-wider text-slate-400 font-bold">
          <span className="truncate">{product.brand}</span>
          {product.shopName && (
            <span className="inline-flex items-center gap-0.5 text-lime-700 normal-case truncate max-w-[110px]">
              <Store className="w-2.5 h-2.5 shrink-0" />
              <span className="truncate">{product.shopName}</span>
            </span>
          )}
        </div>

        <Link
          to={`/product/${product.slug}`}
          className="block font-bold text-slate-800 text-sm mt-0.5 leading-snug line-clamp-2 group-hover:text-lime-700 transition min-h-[2.4rem]"
        >
          {product.title}
        </Link>

        <div className="flex items-center justify-between gap-2 mt-1.5">
          {product.variants.length > 1 && !compact ? (
            <select
              aria-label={`Select pack size for ${product.title}`}
              value={activeVariant?.id}
              onChange={(e) => setSelectedVariantId(e.target.value)}
              className="text-xs font-semibold text-slate-600 bg-slate-100 rounded-lg px-2 py-1 border border-slate-200 focus:outline-none focus:border-lime-600 cursor-pointer"
            >
              {product.variants.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label}
                </option>
              ))}
            </select>
          ) : (
            <span className="text-xs font-medium text-slate-500">
              {activeVariant?.label ?? product.unit}
            </span>
          )}

          <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-md">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            {product.rating.toFixed(1)}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 mt-3 pt-2.5 border-t border-slate-100">
        <div className="flex flex-col">
          <span className="text-sm sm:text-base font-extrabold text-slate-900">
            ₹{displayPrice.toFixed(0)}
          </span>
          {displayOldPrice && (
            <span className="text-[11px] text-slate-400 line-through leading-none">
              ₹{displayOldPrice.toFixed(0)}
            </span>
          )}
        </div>

        <QuantityStepper
          quantity={qty}
          onAdd={() => addToCart(product.id, activeVariant?.id)}
          onIncrement={() => incrementCartItem(product.id, activeVariant?.id)}
          onDecrement={() => decrementCartItem(product.id, activeVariant?.id)}
        />
      </div>
    </article>
  );
};
