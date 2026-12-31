import React, { useEffect, useRef, useState } from "react";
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
import { getErrorMessage } from "@/Core/Utils/error.util";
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
  const { pushNotification, showToast } = useNotifications();

  const [showNewAddressForm, setShowNewAddressForm] = useState(addresses.length === 0);
  const [deliverySlot, setDeliverySlot] = useState<"express" | "scheduled">("express");
  const [paymentMethod, setPaymentMethod] = useState<"razorpay" | "cod">("razorpay");
  const [isPlacing, setIsPlacing] = useState(false);
  const [isSavingAddress, setIsSavingAddress] = useState(false);
  const addressesRef = useRef(addresses);
  const selectedAddressIdRef = useRef(selectedAddressId);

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

  useEffect(() => {
    addressesRef.current = addresses;
    selectedAddressIdRef.current = selectedAddressId;
  }, [addresses, selectedAddressId]);

  useEffect(() => {
    if (!isAuthenticated) return;

    let active = true;
    void villageMartApi
      .getAddresses()
      .then((result) => {
        if (!active) return;
        const savedAddresses = result.data.map((address) => ({
          id: address.id,
          label: address.label,
          recipientName: address.recipientName,
          phone: address.phone,
          street: address.street,
          landmark: address.landmark || undefined,
          city: address.city,
          pincode: address.pincode,
          isDefault: address.isDefault,
        }));
        const localAddressIdFor = (address: (typeof savedAddresses)[number]) =>
          addressesRef.current.find(
            (local) =>
              local.id === address.id ||
              (local.street === address.street &&
                local.pincode === address.pincode &&
                local.recipientName === address.recipientName &&
                local.phone === address.phone),
          )?.id;

        savedAddresses.forEach((address) => {
          if (!localAddressIdFor(address)) addAddress(address);
        });
        if (!selectedAddressIdRef.current && savedAddresses.length > 0) {
          const preferred = savedAddresses.find((address) => address.isDefault) ?? savedAddresses[0];
          selectAddress(localAddressIdFor(preferred) ?? preferred.id);
          setShowNewAddressForm(false);
        }
      })
      .catch((error: unknown) => {
        if (!active) return;
        showToast({
          title: "Saved addresses unavailable",
          body: getErrorMessage(error),
          variant: "error",
        });
      });

    return () => {
      active = false;
    };
  }, [addAddress, isAuthenticated, selectAddress, showToast]);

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

  const persistNewAddress = async () => {
    const values = {
      label: addressForm.values.label,
      recipientName: addressForm.values.recipientName.trim(),
      phone: addressForm.values.phone.trim(),
      street: addressForm.values.street.trim(),
      landmark: addressForm.values.landmark.trim(),
      city: addressForm.values.city.trim(),
      pincode: addressForm.values.pincode.trim(),
    };
    const result = await villageMartApi.saveAddress(values);
    if (!result.success) {
      throw new Error(result.message || "The delivery address could not be saved.");
    }
    return addAddress(values);
  };

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addressForm.validateAll()) return;
    setIsSavingAddress(true);
    try {
      await persistNewAddress();
      addressForm.resetForm();
      setShowNewAddressForm(false);
      showToast({ title: "Address saved", body: "This address is ready for checkout.", variant: "success" });
    } catch (error) {
      showToast({
        title: "Address could not be saved",
        body: error instanceof Error ? error.message : getErrorMessage(error),
        variant: "error",
      });
    } finally {
      setIsSavingAddress(false);
    }
  };

  const finalizeOrderNotification = (orderId: string, riderName: string, eta: number) => {
    pushNotification(
      {
        title: `Order ${orderId} Confirmed!`,
        body: `Packing at ${selectedHub.hubName}. Rider ${riderName} assigned (${eta} mins ETA).`,
        channel: "in_app",
        category: "order",
        link: "/orders",
      },
      "success",
    );
  };

  const handlePlaceOrder = async () => {
    let activeAddress = addresses.find((a) => a.id === selectedAddressId) ?? addresses[0];

    if (showNewAddressForm || !activeAddress) {
      if (!addressForm.validateAll()) return;
    }

    setIsPlacing(true);

    try {
      if (showNewAddressForm || !activeAddress) {
        activeAddress = await persistNewAddress();
        setShowNewAddressForm(false);
      }

      if (!activeAddress) {
        throw new Error("Select or add a delivery address before placing your order.");
      }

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
      if (!orderRes.success) {
        throw new Error(orderRes.message || "The order could not be created.");
      }
      const rawBackendOrderId = orderRes.data?.id;
      const backendOrderId =
        typeof rawBackendOrderId === "number" ? rawBackendOrderId : Number(rawBackendOrderId);
      if (!Number.isFinite(backendOrderId)) {
        throw new Error("The server did not return an order ID for payment.");
      }
      const backendOrderNumber = String(orderRes.data?.orderNumber ?? "");

      if (paymentMethod === "razorpay") {
        const rzp = await villageMartApi.createRazorpayOrder(backendOrderId);
        const keyId = getRazorpayPublicKey(rzp.keyId);
        if (rzp.isSimulated || !keyId || !rzp.razorpayOrderId) {
          throw new Error(
            "Razorpay is not configured for live test checkout. Configure the Razorpay test Key ID and Key Secret on the API server.",
          );
        }

        const scriptReady = await loadRazorpayScript();
        if (!scriptReady || !window.Razorpay) {
          throw new Error("Razorpay Checkout could not be loaded. Check your internet connection and try again.");
        }

        const rzpCheckout = new window.Razorpay({
          key: keyId,
          amount: rzp.amountInPaise,
          currency: rzp.currency,
          name: "VillageMart",
          description: `Order Payment (${cartSummary.itemCount} items)`,
          order_id: rzp.razorpayOrderId,
          prefill: {
            name: activeAddress.recipientName || user?.fullName,
            email: user?.email,
            contact: activeAddress.phone,
          },
          theme: { color: "#65a30d" },
          handler: async (response) => {
            try {
              const verification = await villageMartApi.verifyRazorpayPayment({
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              });
              if (!verification.success) {
                throw new Error(verification.message || "Razorpay payment verification failed.");
              }

              const order = placeOrder({
                paymentMethod: "razorpay",
                deliverySlot,
                address: activeAddress,
                paymentStatus: "Paid",
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                backendOrderId,
                orderNumber: backendOrderNumber || undefined,
              });
              finalizeOrderNotification(order.id, order.riderName, order.etaMinutes);
              setIsPlacing(false);
              navigate(`/orders?placed=${order.id}`, { replace: true });
            } catch (error) {
              setIsPlacing(false);
              showToast({
                title: "Payment verification failed",
                body: error instanceof Error ? error.message : getErrorMessage(error),
                variant: "error",
              });
            }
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

      // Cash on Delivery flow
      const order = placeOrder({
        paymentMethod: "cod",
        deliverySlot,
        address: activeAddress,
        paymentStatus: "Pending",
        backendOrderId,
        orderNumber: backendOrderNumber || undefined,
      });

      finalizeOrderNotification(order.id, order.riderName, order.etaMinutes);
      setIsPlacing(false);
      navigate(`/orders?placed=${order.id}`, { replace: true });
    } catch (error) {
      setIsPlacing(false);
      showToast({
        title: "Checkout Error",
        body: error instanceof Error ? error.message : getErrorMessage(error),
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
                <form onSubmit={(event) => void handleSaveAddress(event)} noValidate className="pt-4 border-t border-slate-100 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormSelect
                      name="label"
                      label="Address Label"
                      requiredMark
                      value={addressForm.values.label}
                      onChange={(value) => addressForm.setFieldValue('label', value)}
                      onBlur={() => addressForm.handleFieldBlur('label')}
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

                  <Button type="submit" size="sm" isLoading={isSavingAddress} loadingText="Saving...">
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
                  Place Order opens the official Razorpay Checkout after the API creates a real Razorpay test order.
                  The API server must have your Razorpay test Key ID and Key Secret configured; no simulated payment is used.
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

    </div>
  );
};

export default CheckoutPage;
