import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, PackageCheck, RefreshCw, Truck, XCircle } from 'lucide-react';
import {
  Alert,
  Badge,
  Button,
  DataTable,
  FormField,
  Modal,
  type DataTableColumn,
} from '@/components';
import {
  deliveryModeLabel,
  portalService,
  type SellerOrderRow,
  unwrapItems,
} from '@/services/portal.service';
import { getErrorMessage } from '@/Core/Utils/error.util';
import { useShopId } from './useShopId';
import { FilterTabs } from '@/Shared/Components/Panel';

const ORDER_STATUSES = [
  'Pending',
  'Accepted',
  'ReadyForPickup',
  'PickedUp',
  'OutForDelivery',
  'Delivered',
  'Rejected',
  'Cancelled',
];

const normalizeStatus = (status: string) => status.replace(/[\s_-]/g, '').toLowerCase();

const Orders: React.FC = () => {
  const { shopId, loading: shopLoading, missing: shopMissing } = useShopId();
  const [orders, setOrders] = useState<SellerOrderRow[]>([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const [actingOrderId, setActingOrderId] = useState<number | null>(null);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [rejectOrder, setRejectOrder] = useState<SellerOrderRow | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [ownDeliveryOrder, setOwnDeliveryOrder] = useState<SellerOrderRow | null>(null);
  const [staffName, setStaffName] = useState('');
  const [staffPhone, setStaffPhone] = useState('');
  const [formError, setFormError] = useState('');

  const loadOrders = useCallback(async () => {
    if (shopId == null) return;
    setLoading(true);
    try {
      const response = await portalService.getSellerOrders(shopId, 100);
      setOrders(unwrapItems<SellerOrderRow>(response.data?.data));
      setAlert((current) => current?.type === 'error' ? null : current);
    } catch (error) {
      setAlert({ type: 'error', message: getErrorMessage(error) });
    } finally {
      setLoading(false);
    }
  }, [shopId]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadOrders();
    }, 0);
    return () => window.clearTimeout(id);
  }, [loadOrders]);

  const runOrderAction = async (
    order: SellerOrderRow,
    action: () => Promise<unknown>,
    successMessage: string,
  ): Promise<boolean> => {
    setActingOrderId(order.sellerOrderId);
    setAlert(null);
    try {
      await action();
      setAlert({ type: 'success', message: successMessage });
      await loadOrders();
      return true;
    } catch (error) {
      setAlert({ type: 'error', message: getErrorMessage(error) });
      return false;
    } finally {
      setActingOrderId(null);
    }
  };

  const handleReject = async () => {
    if (!rejectOrder) return;
    if (!rejectReason.trim()) {
      setFormError('Rejection reason is required.');
      return;
    }
    const succeeded = await runOrderAction(
      rejectOrder,
      () => portalService.rejectSellerOrder(rejectOrder.sellerOrderId, rejectReason.trim()),
      `Order ${rejectOrder.sellerOrderNumber} rejected.`,
    );
    if (succeeded) {
      setRejectOrder(null);
      setRejectReason('');
      setFormError('');
    }
  };

  const handleOwnDelivery = async () => {
    if (!ownDeliveryOrder) return;
    if (!staffName.trim()) {
      setFormError('Delivery staff name is required.');
      return;
    }
    const succeeded = await runOrderAction(
      ownDeliveryOrder,
      () =>
        portalService.assignOwnDelivery(
          ownDeliveryOrder.sellerOrderId,
          staffName.trim(),
          staffPhone.trim(),
        ),
      `Assigned ${staffName.trim()} for seller delivery.`,
    );
    if (succeeded) {
      setOwnDeliveryOrder(null);
      setStaffName('');
      setStaffPhone('');
      setFormError('');
    }
  };

  const filteredOrders = useMemo(
    () =>
      filter
        ? orders.filter((order) => normalizeStatus(order.orderStatus) === normalizeStatus(filter))
        : orders,
    [filter, orders],
  );

  const columns: DataTableColumn<SellerOrderRow>[] = [
    {
      key: 'order',
      header: 'Order',
      render: (order) => (
        <div>
          <p className="font-semibold text-slate-900">{order.sellerOrderNumber}</p>
          <p className="text-xs text-slate-500">{order.shopName}</p>
        </div>
      ),
    },
    { key: 'date', header: 'Date', render: (order) => new Date(order.createdAt).toLocaleDateString() },
    { key: 'delivery', header: 'Delivery', render: (order) => deliveryModeLabel(order.deliveryMode) },
    { key: 'amount', header: 'Amount', render: (order) => `₹${Number(order.totalAmount).toFixed(2)}` },
    { key: 'status', header: 'Status', render: (order) => <Badge label={order.orderStatus} /> },
    {
      key: 'actions',
      header: 'Actions',
      render: (order) => {
        const status = normalizeStatus(order.orderStatus);
        const busy = actingOrderId === order.sellerOrderId;
        return (
          <div className="flex flex-wrap gap-1.5">
            {status === 'pending' && (
              <>
                <Button
                  size="sm"
                  variant="success"
                  icon={<CheckCircle2 className="h-3.5 w-3.5" />}
                  loading={busy}
                  onClick={() =>
                    void runOrderAction(
                      order,
                      () => portalService.acceptSellerOrder(order.sellerOrderId),
                      'Sub-order accepted.',
                    )
                  }
                >
                  Accept
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  icon={<XCircle className="h-3.5 w-3.5" />}
                  disabled={busy}
                  onClick={() => {
                    setRejectOrder(order);
                    setRejectReason('');
                    setFormError('');
                  }}
                >
                  Reject
                </Button>
              </>
            )}
            {status === 'accepted' && (
              <Button
                size="sm"
                icon={<PackageCheck className="h-3.5 w-3.5" />}
                loading={busy}
                onClick={() =>
                  void runOrderAction(
                    order,
                    () => portalService.markReadyForPickup(order.sellerOrderId),
                    'Sub-order marked Ready for Pickup.',
                  )
                }
              >
                Ready for Pickup
              </Button>
            )}
            {(status === 'accepted' || status === 'readyforpickup') && (
              <Button
                size="sm"
                variant="secondary"
                icon={<Truck className="h-3.5 w-3.5" />}
                disabled={busy}
                onClick={() => {
                  setOwnDeliveryOrder(order);
                  setStaffName('');
                  setStaffPhone('');
                  setFormError('');
                }}
              >
                Own Delivery
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  if (shopMissing) {
    return <Alert type="error" message="No shop is linked to this account. Complete shop setup before managing orders." />;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Order History</h1>
          <p className="text-sm text-slate-500">Review your shop sub-orders and update them through the seller workflow.</p>
        </div>
        <Button
          size="sm"
          variant="secondary"
          icon={<RefreshCw className="h-3.5 w-3.5" />}
          loading={loading || shopLoading}
          onClick={() => void loadOrders()}
        >
          Refresh
        </Button>
      </div>

      {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

      <FilterTabs
        value={filter}
        onChange={setFilter}
        options={ORDER_STATUSES}
        allLabel="All orders"
      />

      <DataTable
        data={filteredOrders}
        columns={columns}
        rowKey={(order) => order.sellerOrderId}
        loading={loading || shopLoading}
        searchPlaceholder="Search order number, shop, or status..."
      />

      <Modal
        open={Boolean(rejectOrder)}
        title="Reject Sub-Order"
        subtitle={rejectOrder?.sellerOrderNumber}
        onClose={() => setRejectOrder(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setRejectOrder(null)}>Cancel</Button>
            <Button variant="danger" loading={actingOrderId === rejectOrder?.sellerOrderId} onClick={() => void handleReject()}>
              Reject Order
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <FormField label="Reason" required>
            <textarea
              value={rejectReason}
              onChange={(event) => setRejectReason(event.target.value)}
              rows={3}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              placeholder="Explain why this sub-order cannot be fulfilled."
            />
          </FormField>
          {formError && <p className="text-sm text-rose-600">{formError}</p>}
        </div>
      </Modal>

      <Modal
        open={Boolean(ownDeliveryOrder)}
        title="Assign Seller Delivery"
        subtitle={ownDeliveryOrder?.sellerOrderNumber}
        onClose={() => setOwnDeliveryOrder(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setOwnDeliveryOrder(null)}>Cancel</Button>
            <Button loading={actingOrderId === ownDeliveryOrder?.sellerOrderId} onClick={() => void handleOwnDelivery()}>
              Assign Delivery
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <FormField label="Delivery staff name" required>
            <input
              value={staffName}
              onChange={(event) => setStaffName(event.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </FormField>
          <FormField label="Delivery staff phone">
            <input
              value={staffPhone}
              onChange={(event) => setStaffPhone(event.target.value)}
              inputMode="tel"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </FormField>
          {formError && <p className="text-sm text-rose-600">{formError}</p>}
        </div>
      </Modal>
    </div>
  );
};

export default Orders;
