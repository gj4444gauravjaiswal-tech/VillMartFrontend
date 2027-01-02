import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Heart, MapPin, Package, ShoppingCart } from 'lucide-react';
import { useAuth } from '@/Core/Context/useAuth';
import { useStore, type ReorderItem } from '@/Core/Context/StoreContext';
import { useNotifications } from '@/Core/Context/NotificationContext';
import { villageMartApi, type ApiOrderDto } from '@/Core/Services/villagemart.service';
import { getErrorMessage } from '@/Core/Utils/error.util';
import { Button } from '@/Shared';
import { Card, Empty, HeroBanner, HeroLink, StatCard, StatusPill, money, shortDate } from '@/Shared/Components/Panel';
import './Dashboard.scss';

type AddressSummary =
  | { userId: number; count: number }
  | { userId: number; failed: true };

type OrderSummary =
  | { userId: number; orders: ApiOrderDto[]; totalRecords: number }
  | { userId: number; failed: true };

const Dashboard: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const { orders, wishlist, cartSummary, selectedHub, reorder } = useStore();
  const { unreadCount, channels, setDrawerOpen, showToast } = useNotifications();
  const [addressSummary, setAddressSummary] = useState<AddressSummary | null>(null);
  const [orderSummary, setOrderSummary] = useState<OrderSummary | null>(null);

  useEffect(() => {
    if (!isAuthenticated || user?.id == null) return;

    let active = true;

    villageMartApi
      .getAddresses()
      .then((result) => {
        if (active) setAddressSummary({ userId: user.id, count: result.totalRecords });
      })
      .catch((error: unknown) => {
        if (active) {
          setAddressSummary({ userId: user.id, failed: true });
          showToast({
            title: 'Saved addresses unavailable',
            body: getErrorMessage(error),
            variant: 'error',
          });
        }
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated, user?.id, showToast]);

  useEffect(() => {
    if (!isAuthenticated || user?.id == null) return;

    let active = true;

    villageMartApi
      .getOrders({ pageNumber: 1, pageSize: 4 })
      .then((result) => {
        if (active) {
          setOrderSummary({
            userId: user.id,
            orders: result.data,
            totalRecords: result.totalRecords,
          });
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setOrderSummary({ userId: user.id, failed: true });
          showToast({
            title: 'Orders unavailable',
            body: getErrorMessage(error),
            variant: 'error',
          });
        }
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated, user?.id, showToast]);

  const addressesLoading =
    isAuthenticated && user?.id != null && addressSummary?.userId !== user.id;
  const ordersLoading =
    isAuthenticated && user?.id != null && orderSummary?.userId !== user.id;
  const addressCount =
    addressSummary && user?.id != null && addressSummary.userId === user.id && 'count' in addressSummary
      ? addressSummary.count
      : null;
  const apiOrderSummary =
    orderSummary && user?.id != null && orderSummary.userId === user.id && 'orders' in orderSummary
      ? orderSummary
      : null;
  const dashboardOrders = apiOrderSummary
    ? apiOrderSummary.orders.map((order) => ({
        id: order.orderNumber || order.publicId,
        createdAt: order.createdAt,
        itemTitles: (order.items ?? []).map((item) => item.productTitle),
        image: order.items?.[0]?.productImage,
        total: order.totalAmount,
        status: order.orderStatus,
        reorderItems: (order.items ?? []).map((item) => ({
          productId: item.productId ?? 0,
          title: item.productTitle,
          variantLabel: item.variantLabel || '1 unit',
          quantity: item.quantity,
        })),
      }))
    : orders.slice(0, 4).map((order) => ({
        id: order.id,
        createdAt: order.createdAt,
        itemTitles: order.items.map((item) => item.title),
        image: order.items[0]?.img,
        total: order.total,
        status: order.status,
        reorderItems: order.items.map(({ productId, title, variantLabel, quantity }) => ({
          productId,
          title,
          variantLabel,
          quantity,
        })),
      }));
  const orderCount = apiOrderSummary?.totalRecords ?? orders.length;

  const handleReorder = (items: ReorderItem[]) => {
    const result = reorder(items);
    if (result.addedItems > 0) {
      showToast({
        title: 'Added to cart',
        body: `${result.addedItems} product${result.addedItems === 1 ? '' : ' types'} added from this order.`,
        variant: 'success',
      });
    }
    if (result.unavailableItems.length > 0) {
      showToast({
        title: 'Some products unavailable',
        body: result.unavailableItems.join(', '),
        variant: 'warning',
      });
    }
  };

  return (
    <>
      <HeroBanner
        eyebrow={`${selectedHub.etaMinutes}-min express member`}
        title={`Welcome back, ${user?.fullName || 'Member'}!`}
        subtitle="Your orders, saved favourites and delivery alerts in one place."
        actions={
          <>
            <HeroLink to="/shop">Shop fresh</HeroLink>
            <button type="button" onClick={() => setDrawerOpen(true)} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 cursor-pointer">
              <Bell className="w-4 h-4" /> Alerts ({unreadCount})
            </button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard label="Total orders" value={orderCount} loading={ordersLoading} to="/user/orders" icon={<Package className="w-5 h-5" />} />
        <StatCard label="Cart items" value={cartSummary.itemCount} tone="emerald" to="/cart" icon={<ShoppingCart className="w-5 h-5" />} />
        <StatCard label="Wishlist" value={wishlist.length} tone="rose" to="/wishlist" icon={<Heart className="w-5 h-5" />} />
        <StatCard label="Saved addresses" value={addressCount ?? '—'} loading={addressesLoading} tone="sky" to="/user/profile" icon={<MapPin className="w-5 h-5" />} />
      </div>

      <Card
        title="Your cart"
        subtitle={`${cartSummary.itemCount} item${cartSummary.itemCount === 1 ? '' : 's'} in your basket`}
        actions={<Link to="/cart" className="text-xs font-bold text-lime-700 hover:underline">Open cart →</Link>}
      >
        {cartSummary.detailedItems.length === 0 ? (
          <Empty title="Your cart is empty" hint="Add products or reorder a past basket." action={<Link to="/shop" className="text-sm font-bold text-lime-700">Browse products →</Link>} />
        ) : (
          <ul className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
            {cartSummary.detailedItems.map(({ cartItem, product, lineTotal }) => (
              <li key={`${cartItem.productId}-${cartItem.variantId}`} className="flex items-center gap-3 py-3">
                {product.img && <img src={product.img} alt="" className="h-11 w-11 rounded-lg object-cover" />}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-slate-900">{product.title}</p>
                  <p className="text-xs text-slate-500">{cartItem.quantity} × {cartItem.variantLabel}</p>
                </div>
                <span className="text-sm font-bold text-slate-900">{money(lineTotal)}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2" title="Recent orders" actions={<Link to="/user/orders" className="text-xs font-bold text-lime-700 hover:underline">Track all →</Link>}>
          {ordersLoading ? (
            <p className="py-4 text-sm text-slate-500">Loading recent orders…</p>
          ) : dashboardOrders.length === 0 ? (
            <Empty title="No orders yet" hint="Your first delivery is a few taps away." action={<Link to="/shop" className="text-sm font-bold text-lime-700">Start shopping →</Link>} />
          ) : (
            <ul className="divide-y divide-slate-100">
              {dashboardOrders.map((o) => (
                <li key={o.id} className="py-3 flex flex-wrap items-center gap-3">
                  {o.image && <img src={o.image} alt="" className="w-12 h-12 rounded-xl object-cover shrink-0" />}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-extrabold text-slate-900">{o.id}</p>
                    <p className="text-xs text-slate-500 truncate">
                      {shortDate(o.createdAt)} • {o.itemTitles.join(', ')}
                    </p>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="text-sm font-extrabold">{money(o.total)}</p>
                    <StatusPill status={o.status} />
                  </div>
                  <Button size="xs" variant="secondary" onClick={() => handleReorder(o.reorderItems)}>
                    Reorder
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Notification channels" subtitle="How we reach you about orders">
          <ul className="space-y-2.5">
            {[
              ['Web push', channels.webPush],
              ['Phone SMS', channels.phoneSms],
              ['App push', channels.appPush],
            ].map(([label, on]) => (
              <li key={String(label)} className="flex justify-between items-center p-3 rounded-2xl bg-slate-50 text-sm font-semibold">
                {label}
                <StatusPill status={on ? 'Active' : 'Off'} />
              </li>
            ))}
          </ul>
          <Link to="/user/settings" className="block text-center py-2.5 rounded-xl border border-slate-200 text-xs font-bold hover:border-lime-600 hover:text-lime-700">
            Manage alerts
          </Link>
        </Card>
      </div>
    </>
  );
};

export default Dashboard;
