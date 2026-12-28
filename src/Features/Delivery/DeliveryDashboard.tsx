import React, { useState } from 'react';
import { CheckCircle2, Clock3, MapPin, PackageCheck, Phone, Truck } from 'lucide-react';
import { useAuth } from '@/Core/Context/useAuth';
import { useNotifications } from '@/Core/Context/NotificationContext';
import { villageMartApi, type ApiOrderDto } from '@/Core/Services/villagemart.service';
import { getErrorMessage } from '@/Core/Utils/error.util';
import { Button } from '@/Shared/Components/Button';
import {
  CardSkeletons,
  Empty,
  FilterTabs,
  HeroBanner,
  LoadError,
  StatCard,
  StatusPill,
  money,
  shortDate,
  useLoad,
} from '@/Shared/Components/Panel';

const NEXT_STAGE: Record<string, { status: string; label: string; remarks: string }> = {
  Placed: { status: 'Packed', label: 'Mark Packed', remarks: 'Order picked and packed for dispatch.' },
  Confirmed: { status: 'Packed', label: 'Mark Packed', remarks: 'Order picked and packed for dispatch.' },
  Packed: {
    status: 'OutForDelivery',
    label: 'Pick Up / Out for Delivery',
    remarks: 'Delivery partner has picked up the order and is on the way.',
  },
  OutForDelivery: {
    status: 'Delivered',
    label: 'Mark Delivered',
    remarks: 'Order delivered safely to customer.',
  },
};

export const DeliveryDashboard: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useNotifications();
  const [statusFilter, setStatusFilter] = useState('');
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const orders = useLoad(
    async () =>
      (await villageMartApi.getOrders({
        orderStatus: statusFilter || undefined,
        pageNumber: 1,
        pageSize: 40,
      }))?.data ?? [],
    [] as ApiOrderDto[],
    [statusFilter],
  );

  const advanceOrder = async (order: ApiOrderDto) => {
    const step = NEXT_STAGE[order.orderStatus];
    if (!step) return;
    setUpdatingId(order.id);
    try {
      await villageMartApi.saveOrder({
        id: order.publicId,
        orderStatus: step.status,
        remarks: `${step.remarks} (${user?.fullName || 'Delivery Partner'})`,
      });
      showToast({
        title: `Order ${order.orderNumber} updated`,
        body: `Status moved to ${step.status}. Customer notification sent.`,
        variant: 'success',
      });
      await orders.reload();
    } catch (err) {
      showToast({ title: 'Status update failed', body: getErrorMessage(err), variant: 'error' });
    } finally {
      setUpdatingId(null);
    }
  };

  const pendingCount = orders.data.filter((o) =>
    ['Placed', 'Confirmed', 'Packed'].includes(o.orderStatus),
  ).length;
  const activeRunCount = orders.data.filter((o) => o.orderStatus === 'OutForDelivery').length;
  const deliveredCount = orders.data.filter((o) => o.orderStatus === 'Delivered').length;

  return (
    <>
      <HeroBanner
        eyebrow="Delivery Console"
        title={`Ready for Dispatch, ${user?.fullName || 'Partner'}`}
        subtitle="Update pickup & doorstep delivery status so customers get live mobile and web alerts."
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <StatCard
          label="Ready to pick / pack"
          value={pendingCount}
          tone="amber"
          loading={orders.loading}
          icon={<Clock3 className="w-5 h-5" />}
        />
        <StatCard
          label="Out for delivery"
          value={activeRunCount}
          tone="sky"
          loading={orders.loading}
          icon={<Truck className="w-5 h-5" />}
        />
        <StatCard
          label="Delivered"
          value={deliveredCount}
          tone="emerald"
          loading={orders.loading}
          icon={<CheckCircle2 className="w-5 h-5" />}
        />
      </div>

      <FilterTabs
        value={statusFilter}
        onChange={setStatusFilter}
        options={['Placed', 'Confirmed', 'Packed', 'OutForDelivery', 'Delivered']}
      />
      <LoadError message={orders.error} onRetry={() => void orders.reload()} />

      {orders.loading ? (
        <CardSkeletons />
      ) : orders.data.length === 0 ? (
        <div className="eco-panel__card">
          <Empty title="No delivery tasks found" hint="Assigned or active orders will appear here." />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {orders.data.map((order) => {
            const nextStep = NEXT_STAGE[order.orderStatus];
            return (
              <article key={order.id} className="eco-panel__card p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-black text-slate-900">{order.orderNumber}</p>
                    <p className="text-xs text-slate-500">
                      Placed {shortDate(order.createdAt)} • ETA {order.etaMinutes} mins
                    </p>
                  </div>
                  <StatusPill status={order.orderStatus} />
                </div>

                <div className="rounded-2xl bg-slate-50 p-3.5 text-xs text-slate-700 space-y-1.5">
                  <p className="font-bold text-slate-900 flex items-center gap-1.5">
                    <PackageCheck className="w-3.5 h-3.5 text-lime-600" />
                    {order.shippingName} • {order.itemCount} item(s) • {money(order.totalAmount)} ({order.paymentMethod} - {order.paymentStatus})
                  </p>
                  <p className="flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-lime-600 shrink-0 mt-0.5" />
                    {order.shippingAddress}, {order.shippingCity} - {order.shippingPincode}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-lime-600" />
                    {order.shippingPhone}
                  </p>
                </div>

                {nextStep && (
                  <div className="flex justify-end">
                    <Button
                      size="sm"
                      disabled={updatingId === order.id}
                      onClick={() => void advanceOrder(order)}
                    >
                      {updatingId === order.id ? 'Updating...' : nextStep.label}
                    </Button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </>
  );
};

export default DeliveryDashboard;
