import React, { useState } from 'react';
import { Eye, MapPin, PackageCheck, Phone, RefreshCw } from 'lucide-react';
import { villageMartApi, type ApiOrderDto, type DeliveryPartnerDto } from '@/Core/Services/villagemart.service';
import { useNotifications } from '@/Core/Context/NotificationContext';
import { getErrorMessage } from '@/Core/Utils/error.util';
import { Button } from '@/Shared/Components/Button';
import { Modal } from '@/Shared/Components/Modal';
import { DataTable, type Column } from '@/Shared/Components/Tables';
import {
  FilterTabs,
  LoadError,
  PageHeader,
  SearchInput,
  StatusPill,
  humanize,
  money,
  shortDate,
  useDebounced,
  useLoad,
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
  const [selectedOrder, setSelectedOrder] = useState<ApiOrderDto | null>(null);
  const term = useDebounced(search);

  const orders = useLoad(
    async () =>
      (await villageMartApi.getOrders({
        orderStatus: status || undefined,
        searchTerm: term || undefined,
        pageSize: 100,
      }))?.data ?? [],
    [] as ApiOrderDto[],
    [status, term],
  );
  const riders = useLoad(
    async () => (canAssignRider ? await villageMartApi.getDeliveryPartners() : []),
    [] as DeliveryPartnerDto[],
    [canAssignRider],
  );

  const safeOrders = Array.isArray(orders.data) ? orders.data : [];
  const safeRiders = Array.isArray(riders.data) ? riders.data : [];

  const q = term.trim().toLowerCase();
  const visible = safeOrders.filter(
    (o) => !q || `${o.orderNumber} ${o.shippingName} ${o.shippingPhone}`.toLowerCase().includes(q),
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

  const columns: Column<ApiOrderDto>[] = [
    {
      header: 'Order',
      cell: (o) => (
        <div className="min-w-[140px]">
          <p className="font-extrabold text-slate-900 text-xs">{o.orderNumber}</p>
          <p className="text-[11px] text-slate-400">{shortDate(o.createdAt)}</p>
        </div>
      ),
    },
    {
      header: 'Customer',
      cell: (o) => (
        <div className="min-w-[150px]">
          <p className="font-bold text-slate-800 text-xs">{o.shippingName}</p>
          <p className="text-[11px] text-slate-500">{o.shippingPhone}</p>
        </div>
      ),
    },
    {
      header: 'Items',
      cell: (o) => {
        const items = (o.items ?? []).filter(
          (i) => !shopkeeperId || !i.shopkeeperId || i.shopkeeperId === shopkeeperId,
        );
        const count = items.length || o.itemCount || 0;
        const first = items[0]?.productTitle;
        return (
          <div className="max-w-[190px]">
            <p className="text-xs font-bold text-slate-800">{count} item{count === 1 ? '' : 's'}</p>
            {first && <p className="text-[11px] text-slate-500 truncate">{first}</p>}
          </div>
        );
      },
    },
    {
      header: 'Amount',
      cell: (o) => (
        <div className="min-w-[100px]">
          <p className="font-extrabold text-slate-900 text-xs">{money(o.totalAmount)}</p>
          <p className="text-[11px] text-slate-400">{o.paymentMethod} • {o.paymentStatus}</p>
        </div>
      ),
    },
    {
      header: 'Status',
      cell: (o) => (
        <div className="flex flex-col gap-1.5 min-w-[130px]">
          <StatusPill status={o.orderStatus} />
          <select
            aria-label={`Update status for ${o.orderNumber}`}
            value={o.orderStatus}
            onChange={(e) => void update(o, e.target.value)}
            className="eco-panel__control px-2 py-1 text-xs font-bold !bg-lime-50 !border-lime-300 text-lime-900"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {humanize(s)}
              </option>
            ))}
          </select>
        </div>
      ),
    },
    ...(canAssignRider
      ? [
          {
            header: 'Rider',
            cell: (o: ApiOrderDto) => (
              <select
                aria-label={`Assign rider for ${o.orderNumber}`}
                value={o.deliveryPartnerId ?? ''}
                onChange={(e) => e.target.value && void update(o, o.orderStatus, Number(e.target.value))}
                className="eco-panel__control px-2 py-1 text-xs font-semibold min-w-[145px]"
              >
                <option value="">Assign rider…</option>
                {safeRiders.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.fullName} ({p.vehicleType})
                  </option>
                ))}
              </select>
            ),
          },
        ]
      : []),
    {
      header: 'Actions',
      align: 'right',
      cell: (o) => (
        <Button
          size="xs"
          variant="outline"
          leftIcon={<Eye className="w-3.5 h-3.5" />}
          onClick={() => setSelectedOrder(o)}
        >
          View
        </Button>
      ),
    },
  ];

  const selectedItems = selectedOrder
    ? (selectedOrder.items ?? []).filter(
        (i) => !shopkeeperId || !i.shopkeeperId || i.shopkeeperId === shopkeeperId,
      )
    : [];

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

      <div className="eco-panel__card p-2 sm:p-4">
        <DataTable
          columns={columns}
          rows={visible}
          rowKey={(o) => o.id}
          loading={orders.loading}
          emptyText="No orders found."
          pageSize={10}
        />
      </div>

      <Modal
        isOpen={selectedOrder !== null}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder ? `Order ${selectedOrder.orderNumber}` : 'Order Details'}
      >
        {selectedOrder && (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-2">
                <StatusPill status={selectedOrder.orderStatus} />
                <StatusPill status={selectedOrder.paymentStatus} />
              </div>
              <span className="text-slate-500">{shortDate(selectedOrder.createdAt)}</span>
            </div>

            <div className="rounded-2xl bg-slate-50 p-3.5 space-y-1.5 text-slate-600">
              <p className="flex items-center gap-2 font-bold text-slate-900">
                <Phone className="w-3.5 h-3.5 text-lime-600" />
                {selectedOrder.shippingName} • {selectedOrder.shippingPhone}
              </p>
              <p className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-lime-600 shrink-0 mt-0.5" />
                {selectedOrder.shippingAddress}, {selectedOrder.shippingCity} - {selectedOrder.shippingPincode}
              </p>
              {selectedOrder.deliveryPartnerName && (
                <p className="text-slate-700 font-semibold">
                  Rider: {selectedOrder.deliveryPartnerName} {selectedOrder.deliveryPartnerPhone ? `(${selectedOrder.deliveryPartnerPhone})` : ''}
                </p>
              )}
            </div>

            {selectedItems.length > 0 && (
              <div className="border border-slate-100 rounded-2xl overflow-hidden">
                <ul className="divide-y divide-slate-100">
                  {selectedItems.map((i) => (
                    <li key={i.id} className="flex justify-between gap-3 px-3.5 py-2.5">
                      <span className="text-slate-700">
                        {i.quantity} × {i.productTitle} {i.variantLabel ? `(${i.variantLabel})` : ''}
                      </span>
                      <span className="font-bold text-slate-900">{money(i.lineTotal)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-sm font-extrabold text-slate-900">
              <span>Total ({selectedOrder.paymentMethod})</span>
              <span>{money(selectedOrder.totalAmount)}</span>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
};
