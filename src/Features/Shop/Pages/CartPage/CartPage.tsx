import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ShoppingBag, Tag, Trash2, Zap } from "lucide-react";
import { useStore } from "@/Core/Context/StoreContext";
import { useNotifications } from "@/Core/Context/NotificationContext";
import { Button, EmptyState, QuantityStepper } from "@/Shared";
import "./CartPage.scss";

export const CartPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    coupons,
    freeDeliveryThreshold,
    deliveryFeeRate,
    cartSummary,
    selectedHub,
    appliedCoupon,
    incrementCartItem,
    decrementCartItem,
    removeFromCart,
    applyCoupon,
    removeCoupon,
    clearCart,
  } = useStore();
  const { showToast } = useNotifications();
  const [couponText, setCouponText] = useState("");

  const handleCoupon = (code?: string) => {
    const res = applyCoupon(code ?? couponText);
    showToast({
      title: res.ok ? "Coupon Applied" : "Coupon Notice",
      body: res.message,
      variant: res.ok ? "success" : "warning",
    });
    if (res.ok) setCouponText("");
  };

  return (
    <div className="eco-cart-page bg-slate-50/50 py-10 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              VillageMart Shopping Basket
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-lime-600 fill-lime-600" />
              <span>
                {selectedHub.etaMinutes}-minute delivery to {selectedHub.area} • Free delivery above ₹149
              </span>
            </p>
          </div>
          {cartSummary.itemCount > 0 && (
            <Button variant="outline" size="sm" onClick={clearCart}>
              Clear Basket
            </Button>
          )}
        </div>

        {cartSummary.itemCount === 0 ? (
          <EmptyState
            icon={<ShoppingBag className="w-8 h-8" />}
            title="Your shopping basket is empty"
            description="Looks like you haven't added any items yet. Free delivery above ₹149!"
            action={
              <Link to="/shop">
                <Button>Start Shopping</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 space-y-4">
              {cartSummary.detailedItems.map(
                ({ cartItem, product, unitPrice, lineTotal }) => (
                  <div
                    key={`${cartItem.productId}-${cartItem.variantId}`}
                    className="bg-white rounded-2xl border border-slate-100 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <Link
                        to={`/product/${product.slug}`}
                        className="w-20 h-20 rounded-xl overflow-hidden bg-slate-50 shrink-0"
                      >
                        <img
                          src={product.img}
                          alt={product.title}
                          className="w-full h-full object-cover"
                        />
                      </Link>
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          {product.brand} {product.shopName ? `• ${product.shopName}` : ""}
                        </p>
                        <Link
                          to={`/product/${product.slug}`}
                          className="text-sm sm:text-base font-bold text-slate-900 hover:text-lime-700 line-clamp-1"
                        >
                          {product.title}
                        </Link>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Pack: {cartItem.variantLabel} • ₹{unitPrice.toFixed(0)} each
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4">
                      <QuantityStepper
                        size="md"
                        quantity={cartItem.quantity}
                        onAdd={() => incrementCartItem(product.id, cartItem.variantId)}
                        onIncrement={() => incrementCartItem(product.id, cartItem.variantId)}
                        onDecrement={() => decrementCartItem(product.id, cartItem.variantId)}
                      />
                      <span className="text-base font-extrabold text-slate-900 min-w-[68px] text-right">
                        ₹{lineTotal.toFixed(0)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id, cartItem.variantId)}
                        aria-label="Remove item"
                        className="p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ),
              )}
            </div>

            <aside className="lg:col-span-4 bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-5 lg:sticky lg:top-24">
              <h2 className="text-lg font-extrabold text-slate-900">Bill Details</h2>

              <div className="rounded-2xl bg-lime-50 border border-lime-200 p-3 text-xs font-bold text-lime-900">
                {cartSummary.amountForFreeDelivery > 0
                  ? `Add ₹${cartSummary.amountForFreeDelivery.toFixed(0)} more to get FREE delivery (above ₹${freeDeliveryThreshold}).`
                  : `FREE Delivery unlocked! You saved ₹${deliveryFeeRate}.`}
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-lime-600" />
                  Apply Coupon
                </p>
                {appliedCoupon ? (
                  <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 text-xs">
                    <span className="font-bold text-emerald-800">
                      {appliedCoupon.code} (-₹{cartSummary.discount.toFixed(0)})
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
                        value={couponText}
                        onChange={(e) => setCouponText(e.target.value)}
                        placeholder="Promo code..."
                        className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs uppercase font-semibold focus:outline-none focus:border-lime-600"
                      />
                      <Button size="xs" onClick={() => handleCoupon()}>
                        Apply
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {coupons.map((c) => (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => handleCoupon(c.code)}
                          className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-lime-50 border border-lime-200 text-lime-800 hover:bg-lime-100 cursor-pointer"
                        >
                          {c.code}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>

              <div className="space-y-2 text-sm text-slate-600 pt-3 border-t border-slate-100">
                <div className="flex justify-between">
                  <span>Items Total ({cartSummary.itemCount})</span>
                  <span className="font-bold text-slate-900">
                    ₹{cartSummary.subtotal.toFixed(0)}
                  </span>
                </div>
                {cartSummary.discount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>Promo Discount</span>
                    <span>-₹{cartSummary.discount.toFixed(0)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Delivery Fee</span>
                  <span className="font-bold text-slate-900">
                    {cartSummary.deliveryFee === 0 ? (
                      <span className="text-emerald-600">FREE</span>
                    ) : (
                      `₹${cartSummary.deliveryFee.toFixed(0)}`
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-base font-extrabold text-slate-900 pt-3 border-t border-slate-100">
                  <span>Grand Total</span>
                  <span>₹{cartSummary.total.toFixed(0)}</span>
                </div>
              </div>

              <Button
                fullWidth
                size="lg"
                rightIcon={<ArrowRight className="w-4 h-4" />}
                onClick={() => navigate("/checkout")}
              >
                Proceed to Checkout
              </Button>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartPage;
