import React, { useMemo } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import {
  CheckCircle2,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  Truck,
  Zap,
} from "lucide-react";
import { PageHeader, useLoad } from "@/Shared/Components/Panel";
import { useAuth } from "@/Core/Context/useAuth";
import { useStore, type OrderRecord, type OrderStatus } from "@/Core/Context/StoreContext";
import { useNotifications } from "@/Core/Context/NotificationContext";
import { villageMartApi, type ApiOrderDto } from "@/Core/Services/villagemart.service";
import { Alert, Badge, Button, EmptyState } from "@/Shared";
import "./OrdersPage.scss";

const MAP_API_STATUS: Record<string, OrderStatus> = {
  Placed: "placed",
  Confirmed: "confirmed",
  Packed: "packed",
  OutForDelivery: "out_for_delivery",
  Delivered: "delivered",
  Cancelled: "cancelled",
};

function mapApiOrder(dto: ApiOrderDto): OrderRecord {
  return {
    id: dto.orderNumber || dto.publicId,
    backendOrderId: dto.id,
    createdAt: dto.createdAt,
    status: MAP_API_STATUS[dto.orderStatus] ?? "placed",
    etaMinutes: dto.etaMinutes ?? 0,
    deliverySlot: dto.deliverySlot?.toLowerCase() === "scheduled" ? "scheduled" : "express",
    paymentMethod: dto.paymentMethod?.toLowerCase() === "cod" ? "cod" : "razorpay",
    paymentStatus: dto.paymentStatus === "Paid" ? "Paid" : dto.paymentStatus === "Failed" ? "Failed" : "Pending",
    subtotal: dto.subtotal,
    discount: dto.discountAmount,
    deliveryFee: dto.deliveryFee,
    handlingFee: 0,
    total: dto.totalAmount,
    riderName: dto.deliveryPartnerName || "Awaiting rider assignment",
    riderPhone: dto.deliveryPartnerPhone || "",
    address: {
      id: `addr-${dto.id}`,
      label: "Delivery",
      recipientName: dto.shippingName,
      phone: dto.shippingPhone,
      street: dto.shippingAddress,
      city: dto.shippingCity,
      pincode: dto.shippingPincode,
    },
    items: (dto.items ?? []).map((i) => ({
    productId: i.productId ?? 0,
    title: i.productTitle,
    brand: "",
    img: i.productImage || "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=300&q=80",
    variantLabel: i.variantLabel || "1 unit",
    unitPrice: i.unitPrice,
    quantity: i.quantity,
  })),
  };
}

const STATUS_STEPS: Array<{ key: OrderStatus; label: string }> = [
  { key: "placed", label: "Placed" },
  { key: "confirmed", label: "Confirmed" },
  { key: "packed", label: "Packed" },
  { key: "out_for_delivery", label: "Out for Delivery" },
  { key: "delivered", label: "Delivered" },
];

interface OrdersLoadResult {
  userId: number | null;
  orders: OrderRecord[];
}

export const OrdersPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const inPanel = useLocation().pathname.startsWith("/user");
  const placedOrderId = searchParams.get("placed");

  const { isAuthenticated, user } = useAuth();
  const { orders: localOrders, reorder } = useStore();
  const { showToast } = useNotifications();
  const orderLoad = useLoad(
    async () => {
      const userId = user?.id ?? null;
      if (!isAuthenticated || userId == null) return { userId, orders: [] };
      const result = await villageMartApi.getOrders({ pageNumber: 1, pageSize: 30 });
      return { userId, orders: result.data.map(mapApiOrder) };
    },
    { userId: null, orders: [] } as OrdersLoadResult,
    [isAuthenticated, user?.id],
  );
  const orderLoadMatchesUser = orderLoad.data.userId === (user?.id ?? null);
  const ordersLoading = orderLoad.loading || !orderLoadMatchesUser;
  const ordersError = orderLoadMatchesUser ? orderLoad.error : "";

  const orders = useMemo(() => {
    const apiOrders = orderLoadMatchesUser ? orderLoad.data.orders : [];
    const apiIds = new Set(apiOrders.map((o) => o.id));
    return [...apiOrders, ...localOrders.filter((o) => !apiIds.has(o.id))];
  }, [localOrders, orderLoad.data.orders, orderLoadMatchesUser]);

  const handleReorder = (order: OrderRecord) => {
    const result = reorder(order.items);
    if (result.addedItems > 0) {
      showToast({
        title: "Added to cart",
        body: `${result.addedItems} product${result.addedItems === 1 ? "" : " types"} added from this order.`,
        variant: "success",
      });
    }
    if (result.unavailableItems.length > 0) {
      showToast({
        title: "Some products unavailable",
        body: result.unavailableItems.join(", "),
        variant: "warning",
      });
    }
  };

  return (
    <div className={inPanel ? "" : "bg-slate-50/60 min-h-screen py-8 px-4 sm:px-6"}>
      <div className="max-w-5xl mx-auto space-y-5">
        <PageHeader
          icon={<Truck className="w-5 h-5" />}
          title="My Orders & Live Tracking"
          subtitle="Track deliveries, payment status and reorder past baskets."
          actions={
            <Link to="/shop">
              <Button size="sm">Shop More</Button>
            </Link>
          }
        />

        {placedOrderId && (
          <Alert variant="success" title="Order Confirmed!">
            Order <strong>{placedOrderId}</strong> is confirmed and being packed. Watch live status updates below!
          </Alert>
        )}

        {ordersError && (
          <Alert
            variant="error"
            title="Orders could not be loaded"
            action={
              <Button size="sm" variant="outline" onClick={() => void orderLoad.reload()}>
                Try again
              </Button>
            }
          >
            {ordersError}
          </Alert>
        )}

        {ordersLoading && orders.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Loading your orders…
          </div>
        ) : ordersError && orders.length === 0 ? (
          null
        ) : orders.length === 0 ? (
          <EmptyState
            icon={<Package className="w-8 h-8" />}
            title="No orders placed yet"
            description="Once you place an order, you can track your rider live and receive Web & Mobile push notifications here."
            action={
              <Link to="/shop">
                <Button>Start Your First Order</Button>
              </Link>
            }
          />
        ) : (
          <div className="space-y-5">
            {orders.map((order) => {
              const currentStepIdx = Math.max(
                0,
                STATUS_STEPS.findIndex((s) => s.key === order.status),
              );
              const progressPct = (currentStepIdx / (STATUS_STEPS.length - 1)) * 100;

              return (
                <article
                  key={order.id}
                  className="eco-panel__card p-5 sm:p-7 space-y-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                    <div>
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                          {order.id}
                        </h2>
                        <Badge
                          variant={order.status === "delivered" ? "emerald" : "lime"}
                          icon={<Zap className="w-3 h-3" />}
                        >
                          {order.status === "delivered"
                            ? "DELIVERED"
                            : order.etaMinutes > 0
                              ? `ETA ${order.etaMinutes} MINS`
                              : order.status.replaceAll("_", " ").toUpperCase()}
                        </Badge>
                        <Badge variant={order.paymentStatus === "Paid" ? "emerald" : "amber"}>
                          {order.paymentMethod.toUpperCase()} • {order.paymentStatus}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">
                        Placed {new Date(order.createdAt).toLocaleString()}
                        {order.razorpayPaymentId ? ` • Razorpay Ref: ${order.razorpayPaymentId}` : ""}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-xs text-slate-400">
                        {order.deliveryFee === 0 ? "Free Delivery" : `Includes ₹${order.deliveryFee} Delivery`}
                      </p>
                      <p className="text-xl font-extrabold text-slate-900">
                        ₹{order.total.toFixed(0)}
                      </p>
                    </div>
                  </div>

                  {/* 5-Step Progress Tracker */}
                  <div className="space-y-3">
                    <div className="relative h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="eco-orders__step-line h-full bg-lime-600 rounded-full"
                        style={{ width: `${Math.max(8, progressPct)}%` }}
                      />
                    </div>
                    <div className="grid grid-cols-5 gap-1 sm:gap-2 text-center">
                      {STATUS_STEPS.map((step, idx) => {
                        const completed = idx <= currentStepIdx;
                        return (
                          <div key={step.key} className="space-y-1">
                            <div
                              className={`w-6 h-6 mx-auto rounded-full flex items-center justify-center text-[11px] font-bold ${
                                completed ? "bg-lime-600 text-white" : "bg-slate-100 text-slate-400"
                              }`}
                            >
                              {completed ? <CheckCircle2 className="w-3.5 h-3.5" /> : idx + 1}
                            </div>
                            <p className={`text-[9px] sm:text-[11px] leading-tight font-bold ${completed ? "text-slate-900" : "text-slate-400"}`}>
                              {step.label}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Delivery Address & Rider Strip */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 rounded-2xl p-4 text-xs">
                    <div className="flex items-start gap-2.5">
                      <MapPin className="w-4 h-4 text-lime-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold text-slate-900">
                          Delivering to {order.address.label} ({order.address.recipientName})
                        </p>
                        <p className="text-slate-500 mt-0.5">
                          {order.address.street}, {order.address.city} - {order.address.pincode}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-lime-100 text-lime-700 flex items-center justify-center shrink-0">
                          <Truck className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">{order.riderName}</p>
                          <p className="text-slate-500 flex items-center gap-1">
                            <Phone className="w-3 h-3" /> {order.riderPhone}
                          </p>
                        </div>
                      </div>

                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                    <div className="flex items-center gap-2 overflow-x-auto pb-1">
                      {order.items.map((item) => (
                        <div
                          key={`${item.productId}-${item.variantLabel}`}
                          className="flex items-center gap-2 bg-slate-50 border border-slate-100 rounded-xl px-2.5 py-1.5 shrink-0"
                        >
                          <img
                            src={item.img}
                            alt={item.title}
                            className="w-8 h-8 rounded-lg object-cover"
                          />
                          <div className="text-[11px]">
                            <p className="font-bold text-slate-800 max-w-[130px] truncate">{item.title}</p>
                            <p className="text-slate-500">
                              {item.quantity} × {item.variantLabel} (₹{item.unitPrice.toFixed(0)})
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <Button
                      size="sm"
                      variant="secondary"
                      leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
                      onClick={() => handleReorder(order)}
                      className="shrink-0"
                    >
                      Reorder Basket
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrdersPage;
