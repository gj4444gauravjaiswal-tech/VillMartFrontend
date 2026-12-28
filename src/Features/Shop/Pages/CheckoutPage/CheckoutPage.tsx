import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  Clock,
  CreditCard,
  MapPin,
  Plus,
  ShieldCheck,
  Truck,
  Wallet,
  Zap,
} from "lucide-react";
import { useAuth } from "@/Core/Context/useAuth";
import { useStore } from "@/Core/Context/StoreContext";
import { useNotifications } from "@/Core/Context/NotificationContext";
import { villageMartApi } from "@/Core/Services/villagemart.service";
import { getRazorpayPublicKey, loadRazorpayScript } from "@/Core/Utils/razorpay.util";
import {
  Alert,
  Button,
  EmptyState,
  FORM_SCHEMAS,
  FormInput,
  FormRadioGroup,
  FormSelect,
  useForm,
} from "@/Shared";
import "./CheckoutPage.scss";

export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const {
    cartSummary,
    addresses,
    selectedAddressId,
    selectAddress,
    addAddress,
    selectedHub,
    appliedCoupon,
    placeOrder,
  } = useStore();
  const { pushNotification, channels, verifiedPhone, showToast } = useNotifications();

  const [showNewAddressForm, setShowNewAddressForm] = useState(addresses.length === 0);
  const [deliverySlot, setDeliverySlot] = useState<"express" | "scheduled">("express");
  const [paymentMethod, setPaymentMethod] = useState<"razorpay" | "cod">("razorpay");
  const [isPlacing, setIsPlacing] = useState(false);
  const [gatewaySession, setGatewaySession] = useState<{
    rzpOrderId: string;
    amountInPaise: number;
    backendOrderId?: number;
    backendOrderNumber?: string;
    activeAddress: typeof addresses[number];
    selectedRail: "UPI" | "Card" | "NetBanking" | "Wallet";
  } | null>(null);

  const addressForm = useForm({
    initialValues: {
      label: "Home",
      recipientName: user?.fullName || "",
      phone: "",
      street: "",
      landmark: "",
      city: selectedHub.city,
      pincode: selectedHub.pincode,
    },
    schema: FORM_SCHEMAS.address,
  });

  if (cartSummary.itemCount === 0) {
    return (
      <div className="max-w-4xl mx-auto py-16 px-4">
        <EmptyState
          icon={<Zap className="w-8 h-8" />}
          title="Nothing to checkout yet"
          description="Add fresh groceries to your VillageMart basket before proceeding to express checkout."
          action={
            <Link to="/shop">
              <Button>Browse Fresh Aisles</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addressForm.validateAll()) return;
    addAddress({
      label: addressForm.values.label,
      recipientName: addressForm.values.recipientName.trim(),
      phone: addressForm.values.phone.trim(),
      street: addressForm.values.street.trim(),
      landmark: addressForm.values.landmark.trim(),
      city: addressForm.values.city.trim(),
      pincode: addressForm.values.pincode.trim(),
    });
    addressForm.resetForm();
    setShowNewAddressForm(false);
  };

  const finalizeOrderNotification = (orderId: string, total: number, riderName: string, eta: number) => {
    pushNotification(
      {
        title: `Order ${orderId} Confirmed!`,
        body: `Packing at ${selectedHub.hubName}. Rider ${riderName} assigned (${eta} mins ETA).`,
        channel: channels.webPush ? "web" : channels.phoneSms ? "phone" : "app",
        category: "order",
        link: "/orders",
      },
      "success",
    );

    if (channels.phoneSms && verifiedPhone) {
      pushNotification(
        {
          title: `SMS Sent to ${verifiedPhone}`,
          body: `VillageMart: Order ${orderId} for ₹${total.toFixed(0)} confirmed!`,
          channel: "phone",
          category: "order",
          link: "/orders",
        },
        "info",
      );
    }
  };

  const handlePlaceOrder = async () => {
    let activeAddress = addresses.find((a) => a.id === selectedAddressId) ?? addresses[0];

    if (showNewAddressForm || !activeAddress) {
      if (!addressForm.validateAll()) return;
      activeAddress = addAddress({
        label: addressForm.values.label,
        recipientName: addressForm.values.recipientName.trim(),
        phone: addressForm.values.phone.trim(),
        street: addressForm.values.street.trim(),
        landmark: addressForm.values.landmark.trim(),
        city: addressForm.values.city.trim(),
        pincode: addressForm.values.pincode.trim(),
      });
      setShowNewAddressForm(false);
    }

    setIsPlacing(true);

    try {
      let backendOrderId: number | undefined;
      let backendOrderNumber: string | undefined;

      // Attempt backend order creation when authenticated
      if (isAuthenticated) {
        try {
          const orderRes = await villageMartApi.saveOrder({
            shippingName: activeAddress.recipientName,
            shippingPhone: activeAddress.phone,
            shippingAddress: `${activeAddress.street}${activeAddress.landmark ? `, ${activeAddress.landmark}` : ""}`,
            shippingCity: activeAddress.city,
            shippingPincode: activeAddress.pincode,
            deliverySlot: deliverySlot === "express" ? "Express" : "Scheduled",
            etaMinutes: deliverySlot === "express" ? selectedHub.etaMinutes : 45,
            couponCode: appliedCoupon?.code,
            paymentMethod: paymentMethod === "razorpay" ? "Razorpay" : "COD",
            items: cartSummary.detailedItems.map((d) => ({
              productTitle: d.product.title,
              variantLabel: d.cartItem.variantLabel,
              productImage: d.product.img,
              unitPrice: d.unitPrice,
              quantity: d.cartItem.quantity,
            })),
          });
          backendOrderId = orderRes.data?.id as number | undefined;
          backendOrderNumber = orderRes.data?.orderNumber as string | undefined;
        } catch {
          // Fall back cleanly if backend DB isn't migrated yet
        }
      }

      if (paymentMethod === "razorpay") {
        let rzpOrderId = `order_sim_${Date.now()}`;
        let amountInPaise = Math.round(cartSummary.total * 100);
        let currency = "INR";
        let keyId = getRazorpayPublicKey();
        let isSimulated = !keyId;

        if (isAuthenticated && backendOrderId) {
          try {
            const rzp = await villageMartApi.createRazorpayOrder(backendOrderId);
            rzpOrderId = rzp.razorpayOrderId;
            amountInPaise = rzp.amountInPaise;
            currency = rzp.currency;
            keyId = getRazorpayPublicKey(rzp.keyId);
            isSimulated = rzp.isSimulated || !keyId;
          } catch {
            // Continue with local key or sandbox preview
          }
        }

        const scriptReady = !isSimulated && (await loadRazorpayScript());

        if (scriptReady && window.Razorpay && keyId) {
          const rzpCheckout = new window.Razorpay({
            key: keyId,
            amount: amountInPaise,
            currency,
            name: "VillageMart",
            description: `Order Payment (${cartSummary.itemCount} items)`,
            order_id: rzpOrderId,
            prefill: {
              name: activeAddress.recipientName || user?.fullName,
              email: user?.email,
              contact: activeAddress.phone,
            },
            theme: { color: "#65a30d" },
            handler: async (response) => {
              if (isAuthenticated) {
                try {
                  await villageMartApi.verifyRazorpayPayment({
                    razorpayOrderId: response.razorpay_order_id,
                    razorpayPaymentId: response.razorpay_payment_id,
                    razorpaySignature: response.razorpay_signature,
                  });
                } catch {
                  // Logged in backend
                }
              }

              const order = placeOrder({
                paymentMethod: "razorpay",
                deliverySlot,
                address: activeAddress,
                paymentStatus: "Paid",
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                backendOrderId,
                orderNumber: backendOrderNumber,
              });

              finalizeOrderNotification(order.id, order.total, order.riderName, order.etaMinutes);
              setIsPlacing(false);
              navigate(`/orders?placed=${order.id}`, { replace: true });
            },
            modal: {
              ondismiss: () => {
                setIsPlacing(false);
                showToast({
                  title: "Payment Cancelled",
                  body: "Razorpay checkout was closed before payment completed.",
                  variant: "warning",
                });
              },
            },
          });

          rzpCheckout.open();
          return;
        }

        // Interactive Razorpay Test Gateway Modal when live keys aren't configured yet
        setGatewaySession({
          rzpOrderId,
          amountInPaise,
          backendOrderId,
          backendOrderNumber,
          activeAddress,
          selectedRail: "UPI",
        });
        setIsPlacing(false);
        return;
      }

      // Cash on Delivery flow
      const order = placeOrder({
        paymentMethod: "cod",
        deliverySlot,
        address: activeAddress,
        paymentStatus: "Pending",
        backendOrderId,
        orderNumber: backendOrderNumber,
      });

      finalizeOrderNotification(order.id, order.total, order.riderName, order.etaMinutes);
      setIsPlacing(false);
      navigate(`/orders?placed=${order.id}`, { replace: true });
    } catch {
      setIsPlacing(false);
      showToast({
        title: "Checkout Error",
        body: "Could not complete your order. Please try again.",
        variant: "error",
      });
    }
  };

  return (
    <div className="bg-slate-50/60 min-h-screen py-8 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            VillageMart Express Checkout
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Free delivery above ₹149 • Delivered in {selectedHub.etaMinutes} minutes.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-6">
            {/* 1. Delivery Address */}
            <section className="eco-checkout__section bg-white rounded-3xl border border-slate-100 p-5 sm:p-7 shadow-2xs space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-lime-600" />
                  <span>1. Delivery Address</span>
                </h2>
                <Button
                  size="xs"
                  variant="outline"
                  leftIcon={<Plus className="w-3.5 h-3.5" />}
                  onClick={() => setShowNewAddressForm((p) => !p)}
                >
                  {showNewAddressForm ? "Cancel" : "Add New"}
                </Button>
              </div>

              {addresses.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {addresses.map((addr) => {
                    const active = addr.id === selectedAddressId && !showNewAddressForm;
                    return (
                      <button
                        key={addr.id}
                        type="button"
                        onClick={() => {
                          selectAddress(addr.id);
                          setShowNewAddressForm(false);
                        }}
                        className={`text-left p-4 rounded-2xl border transition cursor-pointer ${
                          active
                            ? "border-lime-600 bg-lime-50/50 ring-1 ring-lime-600"
                            : "border-slate-200 bg-white hover:border-slate-300"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                            {addr.label}
                          </span>
                          {active && <CheckCircle2 className="w-4 h-4 text-lime-600 shrink-0" />}
                        </div>
                        <p className="text-sm font-bold text-slate-900 mt-2">{addr.recipientName}</p>
                        <p className="text-xs text-slate-600 mt-0.5">
                          {addr.street}
                          {addr.landmark ? `, ${addr.landmark}` : ""}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {addr.city} - {addr.pincode} • {addr.phone}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}

              {showNewAddressForm && (
                <form onSubmit={handleSaveAddress} noValidate className="pt-4 border-t border-slate-100 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormSelect
                      name="label"
                      label="Address Label"
                      requiredMark
                      value={addressForm.values.label}
                      onChange={addressForm.handleChange}
                      onBlur={addressForm.handleBlur}
                      error={addressForm.errors.label}
                      options={[
                        { label: "Home", value: "Home" },
                        { label: "Work", value: "Work" },
                        { label: "Other", value: "Other" },
                      ]}
                    />
                    <FormInput
                      name="recipientName"
                      label="Recipient Name"
                      requiredMark
                      placeholder="Full name"
                      value={addressForm.values.recipientName}
                      onChange={addressForm.handleChange}
                      onBlur={addressForm.handleBlur}
                      error={addressForm.errors.recipientName}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormInput
                      name="phone"
                      type="tel"
                      label="Mobile Number"
                      requiredMark
                      placeholder="+91 9876543210"
                      value={addressForm.values.phone}
                      onChange={addressForm.handleChange}
                      onBlur={addressForm.handleBlur}
                      error={addressForm.errors.phone}
                    />
                    <FormInput
                      name="pincode"
                      label="PIN Code"
                      requiredMark
                      placeholder="226010"
                      value={addressForm.values.pincode}
                      onChange={addressForm.handleChange}
                      onBlur={addressForm.handleBlur}
                      error={addressForm.errors.pincode}
                    />
                  </div>

                  <FormInput
                    name="street"
                    label="Flat / House No / Street"
                    requiredMark
                    placeholder="House 42, Sector 4"
                    value={addressForm.values.street}
                    onChange={addressForm.handleChange}
                    onBlur={addressForm.handleBlur}
                    error={addressForm.errors.street}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormInput
                      name="landmark"
                      label="Landmark (Optional)"
                      placeholder="Near Main Market"
                      value={addressForm.values.landmark}
                      onChange={addressForm.handleChange}
                      onBlur={addressForm.handleBlur}
                      error={addressForm.errors.landmark}
                    />
                    <FormInput
                      name="city"
                      label="City"
                      requiredMark
                      placeholder="Lucknow"
                      value={addressForm.values.city}
                      onChange={addressForm.handleChange}
                      onBlur={addressForm.handleBlur}
                      error={addressForm.errors.city}
                    />
                  </div>

                  <Button type="submit" size="sm">
                    Save & Use This Address
                  </Button>
                </form>
              )}
            </section>

            {/* 2. Delivery Speed */}
            <section className="eco-checkout__section bg-white rounded-3xl border border-slate-100 p-5 sm:p-7 shadow-2xs space-y-4">
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <Truck className="w-5 h-5 text-lime-600" />
                <span>2. Delivery Speed</span>
              </h2>

              <FormRadioGroup
                name="deliverySlot"
                value={deliverySlot}
                onChange={(val) => setDeliverySlot(val as "express" | "scheduled")}
                options={[
                  {
                    value: "express",
                    label: `Instant ${selectedHub.etaMinutes}-Min Delivery`,
                    description: `Dispatched right now from ${selectedHub.hubName}`,
                    badge: "BLINKIT SPEED",
                    icon: <Zap className="w-4 h-4 text-lime-600 fill-lime-600" />,
                  },
                  {
                    value: "scheduled",
                    label: "Scheduled 45-Min Slot",
                    description: "Consolidated eco-friendly delivery batch",
                    badge: "ECO",
                    icon: <Clock className="w-4 h-4 text-slate-600" />,
                  },
                ]}
              />
            </section>

            {/* 3. Razorpay & COD Payment */}
            <section className="eco-checkout__section bg-white rounded-3xl border border-slate-100 p-5 sm:p-7 shadow-2xs space-y-5">
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <Wallet className="w-5 h-5 text-lime-600" />
                <span>3. Payment Method (Razorpay / COD)</span>
              </h2>

              <FormRadioGroup
                name="paymentMethod"
                columns={2}
                value={paymentMethod}
                onChange={(val) => setPaymentMethod(val as "razorpay" | "cod")}
                options={[
                  {
                    value: "razorpay",
                    label: "Pay Online via Razorpay",
                    description: "UPI, Google Pay, PhonePe, Credit/Debit Cards, NetBanking",
                    badge: "INSTANT",
                    icon: <CreditCard className="w-4 h-4 text-sky-700" />,
                  },
                  {
                    value: "cod",
                    label: "Cash / QR on Delivery",
                    description: "Pay cash or scan rider UPI QR at doorstep",
                    icon: <Wallet className="w-4 h-4 text-emerald-700" />,
                  },
                ]}
              />

              {paymentMethod === "razorpay" && (
                <Alert variant="info" title="Razorpay Secure Checkout">
                  Clicking Place Order launches Razorpay Checkout (UPI, Cards, Wallets & NetBanking).
                  {!getRazorpayPublicKey() &&
                    " Currently in test-preview mode until your Razorpay KeyId & KeySecret are added."}
                </Alert>
              )}

              {paymentMethod === "cod" && (
                <Alert variant="info">
                  Pay via cash or scan the rider&apos;s UPI QR code when your order arrives at your door.
                </Alert>
              )}
            </section>
          </div>

          <aside className="lg:col-span-4 bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-5 lg:sticky lg:top-24">
            <h2 className="text-lg font-extrabold text-slate-900">Order Summary</h2>

            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {cartSummary.detailedItems.map(({ cartItem, product, lineTotal }) => (
                <div
                  key={`${cartItem.productId}-${cartItem.variantId}`}
                  className="flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={product.img}
                      alt={product.title}
                      className="w-10 h-10 rounded-lg object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900 truncate">{product.title}</p>
                      <p className="text-slate-400">
                        {cartItem.quantity} × {cartItem.variantLabel}
                      </p>
                    </div>
                  </div>
                  <span className="font-extrabold text-slate-900 shrink-0">
                    ₹{lineTotal.toFixed(0)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-sm text-slate-600 pt-3 border-t border-slate-100">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-bold text-slate-900">₹{cartSummary.subtotal.toFixed(0)}</span>
              </div>
              {cartSummary.discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Promo Savings</span>
                  <span>-₹{cartSummary.discount.toFixed(0)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Delivery Fee (Free &gt; ₹149)</span>
                <span className="font-bold text-slate-900">
                  {cartSummary.deliveryFee === 0 ? (
                    <span className="text-emerald-600">FREE</span>
                  ) : (
                    `₹${cartSummary.deliveryFee.toFixed(0)}`
                  )}
                </span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-slate-900 pt-3 border-t border-slate-100">
                <span>Total Payable</span>
                <span>₹{cartSummary.total.toFixed(0)}</span>
              </div>
            </div>

            <Button
              fullWidth
              size="lg"
              isLoading={isPlacing}
              loadingText="Processing..."
              onClick={() => void handlePlaceOrder()}
            >
              {paymentMethod === "razorpay"
                ? `Pay ₹${cartSummary.total.toFixed(0)} via Razorpay`
                : `Place COD Order • ₹${cartSummary.total.toFixed(0)}`}
            </Button>

            <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1.5 text-center">
              <ShieldCheck className="w-4 h-4 text-lime-600 shrink-0" />
              <span>256-bit Razorpay Checkout • Live Web & Mobile Notifications</span>
            </p>
          </aside>
        </div>
      </div>

      {/* Interactive Razorpay Payment Gateway Modal (shown when live Razorpay keys are not yet configured) */}
      {gatewaySession && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Razorpay Test Checkout"
        >
          <div className="w-full max-w-md rounded-3xl bg-white shadow-2xl overflow-hidden border border-slate-200">
            <div className="bg-slate-900 text-white px-6 py-5 flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-lime-400 font-bold">
                  Razorpay Secure Checkout (Test Mode)
                </p>
                <h3 className="text-lg font-black mt-0.5">VillageMart</h3>
                <p className="text-xs text-slate-300 mt-0.5">
                  Ref: {gatewaySession.rzpOrderId}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-400">Payable</p>
                <p className="text-2xl font-black text-lime-400">
                  ₹{(gatewaySession.amountInPaise / 100).toFixed(0)}
                </p>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-xs text-slate-500">
                Choose a payment method to authorize this Razorpay transaction:
              </p>

              <div className="grid grid-cols-2 gap-2.5">
                {(["UPI", "Card", "NetBanking", "Wallet"] as const).map((rail) => (
                  <button
                    key={rail}
                    type="button"
                    onClick={() =>
                      setGatewaySession((prev) =>
                        prev ? { ...prev, selectedRail: rail } : null,
                      )
                    }
                    className={`rounded-2xl border px-3 py-3 text-left text-xs font-extrabold transition ${
                      gatewaySession.selectedRail === rail
                        ? "border-lime-600 bg-lime-50 text-lime-900"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {rail === "UPI" && "UPI (GPay / PhonePe)"}
                    {rail === "Card" && "Debit / Credit Card"}
                    {rail === "NetBanking" && "NetBanking"}
                    {rail === "Wallet" && "Wallets (Paytm)"}
                  </button>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                <Button
                  variant="outline"
                  fullWidth
                  onClick={() => {
                    setGatewaySession(null);
                    showToast({
                      title: "Payment Cancelled",
                      body: "Razorpay checkout was cancelled before payment completed.",
                      variant: "warning",
                    });
                  }}
                >
                  Cancel Payment
                </Button>
                <Button
                  fullWidth
                  onClick={async () => {
                    const session = gatewaySession;
                    setGatewaySession(null);
                    setIsPlacing(true);
                    const simPayId = `pay_vm_${Math.random().toString(36).slice(2, 12)}`;
                    if (isAuthenticated && session.backendOrderId) {
                      try {
                        await villageMartApi.verifyRazorpayPayment({
                          razorpayOrderId: session.rzpOrderId,
                          razorpayPaymentId: simPayId,
                          razorpaySignature: "simulated_signature",
                        });
                      } catch {
                        // Logged in backend
                      }
                    }

                    const order = placeOrder({
                      paymentMethod: "razorpay",
                      deliverySlot,
                      address: session.activeAddress,
                      paymentStatus: "Paid",
                      razorpayOrderId: session.rzpOrderId,
                      razorpayPaymentId: simPayId,
                      backendOrderId: session.backendOrderId,
                      orderNumber: session.backendOrderNumber,
                    });

                    finalizeOrderNotification(order.id, order.total, order.riderName, order.etaMinutes);
                    setIsPlacing(false);
                    navigate(`/orders?placed=${order.id}`, { replace: true });
                  }}
                >
                  Authorize ₹{(gatewaySession.amountInPaise / 100).toFixed(0)} ({gatewaySession.selectedRail})
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CheckoutPage;
