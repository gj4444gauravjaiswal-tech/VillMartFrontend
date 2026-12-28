import React, { useState } from 'react';
import { MapPin, PackageCheck, Phone, RefreshCw, Truck } from 'lucide-react';
import { villageMartApi, type ApiOrderDto, type DeliveryPartnerDto } from '@/Core/Services/villagemart.service';
import { useNotifications } from '@/Core/Context/NotificationContext';
import { getErrorMessage } from '@/Core/Utils/error.util';
import { Button } from '@/Shared/Components/Button';
import {
  CardSkeletons, Empty, FilterTabs, LoadError, PageHeader, SearchInput, StatusPill,
  humanize, money, shortDate, useLoad,
} from '@/Shared/Components/Panel';

const STATUSES = ['Placed', 'Confirmed', 'Packed', 'OutForDelivery', 'Delivered', 'Cancelled'];

export const OrderBoard: React.FC<{
  title: string;
  subtitle: string;
  /** Admins can assign riders. */
  canAssignRider?: boolean;
  /** When set, only this shop's items are listed inside each order. */
  shopkeeperId?: number | null;
}> = ({ title, subtitle, canAssignRider, shopkeeperId }) => {
  const { showToast } = useNotifications();
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');

  const orders = useLoad(
    async () => (await villageMartApi.getOrders({ orderStatus: status || undefined, pageSize: 50 }))?.data ?? [],
    [] as ApiOrderDto[],
    [status],
  );
  const riders = useLoad(
    async () => (canAssignRider ? await villageMartApi.getDeliveryPartners() : []),
    [] as DeliveryPartnerDto[],
    [canAssignRider],
  );

  const term = search.trim().toLowerCase();
  const visible = orders.data.filter(
    (o) => !term || `${o.orderNumber} ${o.shippingName} ${o.shippingPhone}`.toLowerCase().includes(term),
  );

  const update = async (order: ApiOrderDto, orderStatus: string, riderId?: number) => {
    try {
      await villageMartApi.saveOrder({
        id: order.publicId,
        orderId: order.id,
        orderStatus,
        deliveryPartnerId: riderId ?? order.deliveryPartnerId ?? undefined,
      });
      showToast({ title: 'Order updated', body: `${order.orderNumber} is ${humanize(orderStatus)}.`, variant: 'success' });
      await orders.reload();
    } catch (err) {
      showToast({ title: 'Update failed', body: getErrorMessage(err), variant: 'error' });
    }
  };

  return (
    <>
      <PageHeader
        icon={<PackageCheck className="w-5 h-5" />}
        title={title}
        subtitle={subtitle}
        actions={
          <>
            <SearchInput value={search} onChange={setSearch} placeholder="Order no, name or phone" />
            <Button size="sm" variant="outline" leftIcon={<RefreshCw className="w-3.5 h-3.5" />} onClick={() => void orders.reload()}>
              Refresh
            </Button>
          </>
        }
      />
      <FilterTabs value={status} onChange={setStatus} options={STATUSES} allLabel="All orders" />
      <LoadError message={orders.error} onRetry={() => void orders.reload()} />

      {orders.loading ? (
        <CardSkeletons />
      ) : visible.length === 0 ? (
        <div className="eco-panel__card">
          <Empty title="No orders found" hint="New orders will appear here." />
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {visible.map((order) => {
            const items = (order.items ?? []).filter(
              (i) => !shopkeeperId || !i.shopkeeperId || i.shopkeeperId === shopkeeperId,
            );
            return (
              <article key={order.id} className="eco-panel__card p-5 flex flex-col gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-extrabold text-slate-900">{order.orderNumber}</p>
                    <p className="text-[11px] text-slate-400">{shortDate(order.createdAt)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-extrabold text-slate-900">{money(order.totalAmount)}</p>
                    <p className="text-[11px] text-slate-400">
                      {order.paymentMethod} • {order.paymentStatus}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <StatusPill status={order.orderStatus} />
                  <StatusPill status={order.paymentStatus} />
                </div>

                <div className="rounded-2xl bg-slate-50 p-3.5 space-y-1.5 text-xs text-slate-600">
                  <p className="flex items-center gap-2 font-bold text-slate-800">
                    <Phone className="w-3.5 h-3.5 text-lime-600" /> {order.shippingName} • {order.shippingPhone}
                  </p>
                  <p className="flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 text-lime-600 shrink-0 mt-0.5" />
                    {order.shippingAddress}, {order.shippingCity} - {order.shippingPincode}
                  </p>
                </div>

                {items.length > 0 && (
                  <ul className="text-xs divide-y divide-slate-100">
                    {items.map((i) => (
                      <li key={i.id} className="flex justify-between gap-3 py-1.5">
                        <span className="text-slate-700">
                          {i.quantity} × {i.productTitle} {i.variantLabel ? `(${i.variantLabel})` : ''}
                        </span>
                        <span className="font-bold">{money(i.lineTotal)}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="mt-auto pt-3 border-t border-slate-100 grid sm:grid-cols-2 gap-3">
                  {canAssignRider && (
                    <label className="flex items-center gap-2">
                      <Truck className="w-4 h-4 text-lime-600 shrink-0" />
                      <select
                        aria-label="Assign delivery partner"
                        value={order.deliveryPartnerId ?? ''}
                        onChange={(e) => e.target.value && void update(order, order.orderStatus, Number(e.target.value))}
                        className="eco-panel__control w-full px-2.5 font-semibold"
                      >
                        <option value="">Assign rider…</option>
                        {riders.data.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.fullName} ({p.vehicleType})
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  <select
                    aria-label="Update order status"
                    value={order.orderStatus}
                    onChange={(e) => void update(order, e.target.value)}
                    className="eco-panel__control w-full px-2.5 font-bold !bg-lime-50 !border-lime-300 text-lime-900"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {humanize(s)}
                      </option>
                    ))}
                  </select>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
};
