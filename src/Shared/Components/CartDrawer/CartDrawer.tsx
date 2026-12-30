import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Tag, Trash2, Zap, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useStore } from '@/Core/Context/StoreContext';
import { useNotifications } from '@/Core/Context/NotificationContext';
import { Drawer } from '@/Shared/Components/Drawer';
import { Button } from '@/Shared/Components/Button';
import { EmptyState } from '@/Shared/Components/EmptyState';
import { QuantityStepper } from '@/Shared/Components/QuantityStepper';
import './CartDrawer.scss';

export const CartDrawer: React.FC = () => {
  const navigate = useNavigate();
  const {
    coupons,
    freeDeliveryThreshold,
    deliveryFeeRate,
    isCartDrawerOpen,
    setCartDrawerOpen,
    cartSummary,
    selectedHub,
    appliedCoupon,
    incrementCartItem,
    decrementCartItem,
    removeFromCart,
    applyCoupon,
    removeCoupon,
  } = useStore();
  const { showToast } = useNotifications();
  const [couponInput, setCouponInput] = useState('');

  const handleApplyCoupon = (codeToApply?: string) => {
    const res = applyCoupon(codeToApply ?? couponInput);
    showToast({
      title: res.ok ? 'Coupon Applied' : 'Coupon Notice',
      body: res.message,
      variant: res.ok ? 'success' : 'warning',
    });
    if (res.ok) setCouponInput('');
  };

  return (
    <Drawer
      isOpen={isCartDrawerOpen}
      onClose={() => setCartDrawerOpen(false)}
      title="Your VillageMart Basket"
      subtitle={`Delivery in ${selectedHub.etaMinutes} mins • ${selectedHub.area}`}
      footer={
        cartSummary.itemCount > 0 ? (
          <div className="space-y-3">
            <div className="space-y-1 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Items Subtotal</span>
                <span className="font-semibold text-slate-900">
                  ₹{cartSummary.subtotal.toFixed(0)}
                </span>
              </div>
              {cartSummary.discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Coupon ({appliedCoupon?.code})</span>
                  <span>-₹{cartSummary.discount.toFixed(0)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Delivery Fee (Free above ₹{freeDeliveryThreshold})</span>
                <span className="font-semibold text-slate-900">
                  {cartSummary.deliveryFee === 0 ? (
                    <span className="text-emerald-600 font-bold">FREE</span>
                  ) : (
                    `₹${cartSummary.deliveryFee.toFixed(0)}`
                  )}
                </span>
              </div>
              <div className="flex justify-between text-sm font-extrabold text-slate-900 pt-1.5 border-t border-slate-200">
                <span>To Pay</span>
                <span>₹{cartSummary.total.toFixed(0)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <Button
                variant="outline"
                size="md"
                onClick={() => {
                  setCartDrawerOpen(false);
                  navigate('/cart');
                }}
              >
                View Cart
              </Button>
              <Button
                variant="primary"
                size="md"
                rightIcon={<ArrowRight className="w-4 h-4" />}
                onClick={() => {
                  setCartDrawerOpen(false);
                  navigate('/checkout');
                }}
              >
                Checkout
              </Button>
            </div>
          </div>
        ) : undefined
      }
    >
      {cartSummary.itemCount === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="w-8 h-8" />}
          title="Your basket is empty"
          description="Add fresh fruits, dairy, groceries, or snacks. Free delivery above ₹149 (₹20 otherwise)."
          action={
            <Button
              onClick={() => {
                setCartDrawerOpen(false);
                navigate('/shop');
              }}
            >
              Browse Products
            </Button>
          }
        />
      ) : (
        <div className="eco-cart-drawer space-y-4">
          <div className="rounded-2xl bg-lime-50 border border-lime-200/80 p-3.5">
            <div className="flex items-center justify-between text-xs font-bold text-lime-900 mb-2">
              <span className="flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-lime-600 fill-lime-600" />
                {cartSummary.amountForFreeDelivery > 0
                  ? `Add ₹${cartSummary.amountForFreeDelivery.toFixed(0)} more to unlock FREE delivery (above ₹${freeDeliveryThreshold})`
                  : `Yay! You unlocked FREE delivery (saved ₹${deliveryFeeRate})`}
              </span>
              <span>{cartSummary.freeDeliveryProgress}%</span>
            </div>
            <div className="h-2 rounded-full bg-white overflow-hidden">
              <div
                className="eco-cart-drawer__progress-bar h-full rounded-full bg-lime-600"
                style={{ width: `${cartSummary.freeDeliveryProgress}%` }}
              />
            </div>
          </div>

          <div className="space-y-3">
            {cartSummary.detailedItems.map(({ cartItem, product, unitPrice, lineTotal }) => (
              <div
                key={`${cartItem.productId}-${cartItem.variantId}`}
                className="flex items-center gap-3 p-3 rounded-2xl border border-slate-100 bg-white shadow-2xs"
              >
                <Link
                  to={`/product/${product.slug}`}
                  onClick={() => setCartDrawerOpen(false)}
                  className="w-16 h-16 rounded-xl overflow-hidden bg-slate-50 shrink-0"
                >
                  <img
                    src={product.img}
                    alt={product.title}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 min-w-0">
                  <Link
                    to={`/product/${product.slug}`}
                    onClick={() => setCartDrawerOpen(false)}
                    className="text-xs font-bold text-slate-900 hover:text-lime-700 line-clamp-1"
                  >
                    {product.title}
                  </Link>
                  <p className="text-[11px] text-slate-400 font-medium">
                    {cartItem.variantLabel} • ₹{unitPrice.toFixed(0)}
                  </p>
                  <div className="flex items-center justify-between gap-2 mt-2">
                    <QuantityStepper
                      quantity={cartItem.quantity}
                      onAdd={() => incrementCartItem(product.id, cartItem.variantId)}
                      onIncrement={() => incrementCartItem(product.id, cartItem.variantId)}
                      onDecrement={() => decrementCartItem(product.id, cartItem.variantId)}
                    />
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold text-slate-900">
                        ₹{lineTotal.toFixed(0)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id, cartItem.variantId)}
                        aria-label="Remove item"
                        className="text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5 space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
              <Tag className="w-3.5 h-3.5 text-lime-600" />
              <span>Apply Promo Code</span>
            </div>

            {appliedCoupon ? (
              <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 text-xs">
                <span className="font-bold text-emerald-800 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  {appliedCoupon.code} applied (-₹{cartSummary.discount.toFixed(0)})
                </span>
                <button
                  type="button"
                  onClick={removeCoupon}
                  className="text-red-600 font-bold hover:underline cursor-pointer"
                >
                  Remove
                </button>
              </div>
            ) : (
              <>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Enter code (e.g. VILLAGE20)"
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold uppercase focus:outline-none focus:border-lime-600"
                  />
                  <Button size="xs" onClick={() => handleApplyCoupon()}>
                    Apply
                  </Button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {coupons.map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => handleApplyCoupon(c.code)}
                      className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-white border border-dashed border-lime-400 text-lime-800 hover:bg-lime-50 cursor-pointer"
                    >
                      {c.code}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </Drawer>
  );
};
