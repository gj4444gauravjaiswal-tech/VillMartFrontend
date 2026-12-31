import React, { useEffect, useState } from 'react';
import { CheckCircle2, RefreshCw, Truck, UserCheck } from 'lucide-react';
import {
  Alert,
  Badge,
  Button,
  DataTable,
  FormField,
  Modal,
  StatCard,
  type DataTableColumn,
} from '@/components';
import { villageMartApi, type DeliveryPartnerDto } from '@/Core/Services/villagemart.service';
import { portalService, type AdminDeliveryRow, unwrapItems } from '@/services/portal.service';
import { DropdownSelect } from '@/Shared/Components/Forms';

export const ManageDeliveries: React.FC = () => {
  const [tab, setTab] = useState<'assignments' | 'partners'>('assignments');
  const [deliveries, setDeliveries] = useState<AdminDeliveryRow[]>([]);
  const [partners, setPartners] = useState<DeliveryPartnerDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [assignRow, setAssignRow] = useState<AdminDeliveryRow | null>(null);
  const [selectedPartnerId, setSelectedPartnerId] = useState('');

  const loadAll = async () => {
    setLoading(true);
    try {
      const [delRes, partList] = await Promise.all([
        portalService.getAdminDeliveries(100),
        villageMartApi.getDeliveryPartners(),
      ]);
      setDeliveries(unwrapItems<AdminDeliveryRow>(delRes.data?.data));
      setPartners(Array.isArray(partList) ? partList : []);
    } catch {
      setAlert({ type: 'error', message: 'Failed to load deliveries or partners.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadAll();
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const handleAssign = async () => {
    if (!assignRow || !selectedPartnerId) return;
    const id = assignRow.assignmentId ?? assignRow.id ?? 0;
    const partnerId = Number(selectedPartnerId);
    try {
      if (assignRow.deliveryPartnerId) {
        await portalService.reassignDelivery(id, partnerId);
      } else {
        await portalService.assignDelivery(id, partnerId);
      }
      setAlert({ type: 'success', message: 'Delivery partner assigned successfully.' });
      setAssignRow(null);
      setSelectedPartnerId('');
      await loadAll();
    } catch {
      setAlert({ type: 'error', message: 'Could not assign delivery partner.' });
    }
  };

  const handleVerify = async (partner: DeliveryPartnerDto) => {
    try {
      await portalService.verifyDeliveryPartner({
        deliveryPartnerId: partner.id,
        isVerified: !partner.isVerified,
        remarks: !partner.isVerified ? 'Verified by Admin' : 'Verification revoked by Admin',
      });
      setAlert({
        type: 'success',
        message: `${partner.fullName} ${!partner.isVerified ? 'verified' : 'unverified'}.`,
      });
      await loadAll();
    } catch {
      setAlert({ type: 'error', message: 'Could not update partner verification.' });
    }
  };

  const deliveryCols: DataTableColumn<AdminDeliveryRow>[] = [
    {
      key: 'order',
      header: 'Order #',
      sortable: true,
      sortAccessor: (r) => r.sellerOrderNumber ?? r.orderNumber ?? '',
      render: (r) => <span className="font-semibold text-slate-900">{r.sellerOrderNumber ?? r.orderNumber ?? `#${r.sellerOrderId ?? r.id}`}</span>,
    },
    { key: 'shop', header: 'Shop', render: (r) => r.shopName || '—' },
    { key: 'partner', header: 'Partner', render: (r) => r.partnerName || 'Unassigned' },
    {
      key: 'fee',
      header: 'Fee / Dist',
      render: (r) => `₹${Number(r.deliveryFee ?? 0).toFixed(0)} • ${Number(r.distanceKm ?? 0).toFixed(1)} km`,
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <Badge label={r.assignmentStatus ?? r.status ?? 'Pending'} />,
    },
    {
      key: 'actions',
      header: 'Action',
      render: (r) => (
        <Button
          size="sm"
          variant="secondary"
          onClick={() => {
            setAssignRow(r);
            setSelectedPartnerId(r.deliveryPartnerId ? String(r.deliveryPartnerId) : '');
          }}
        >
          {r.deliveryPartnerId ? 'Reassign' : 'Assign'}
        </Button>
      ),
    },
  ];

  const partnerCols: DataTableColumn<DeliveryPartnerDto>[] = [
    {
      key: 'name',
      header: 'Partner',
      sortable: true,
      sortAccessor: (r) => r.fullName,
      render: (r) => (
        <div>
          <p className="font-semibold text-slate-900">{r.fullName}</p>
          <p className="text-xs text-slate-500">{r.phone}</p>
        </div>
      ),
    },
    {
      key: 'vehicle',
      header: 'Vehicle',
      render: (r) => `${r.vehicleType} ${r.vehicleNumber ? `• ${r.vehicleNumber}` : ''}`,
    },
    {
      key: 'availability',
      header: 'Availability',
      render: (r) => <Badge label={r.isAvailable ? 'Online' : 'Offline'} tone={r.isAvailable ? 'green' : 'slate'} />,
    },
    {
      key: 'verified',
      header: 'KYC',
      render: (r) => <Badge label={r.isVerified ? 'Verified' : 'Pending'} tone={r.isVerified ? 'green' : 'amber'} />,
    },
    {
      key: 'active',
      header: 'Active Jobs',
      sortable: true,
      sortAccessor: (r) => r.activeDeliveries,
      render: (r) => r.activeDeliveries,
    },
    {
      key: 'actions',
      header: 'Action',
      render: (r) => (
        <Button
          size="sm"
          variant={r.isVerified ? 'secondary' : 'success'}
          icon={<UserCheck className="h-3.5 w-3.5" />}
          onClick={() => void handleVerify(r)}
        >
          {r.isVerified ? 'Revoke' : 'Verify'}
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Delivery Management</h1>
          <p className="text-sm text-slate-500">Assign delivery partners, monitor active jobs, and verify rider KYC.</p>
        </div>
        <Button variant="secondary" icon={<RefreshCw className="h-4 w-4" />} loading={loading} onClick={() => void loadAll()}>
          Refresh
        </Button>
      </div>

      {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total Assignments" value={deliveries.length} icon={<Truck className="h-5 w-5" />} accent="indigo" />
        <StatCard label="Verified Partners" value={partners.filter((p) => p.isVerified).length} icon={<CheckCircle2 className="h-5 w-5" />} accent="emerald" />
        <StatCard label="Online Now" value={partners.filter((p) => p.isAvailable).length} icon={<UserCheck className="h-5 w-5" />} accent="amber" />
      </div>

      <div className="flex gap-2">
        <Button variant={tab === 'assignments' ? 'primary' : 'secondary'} onClick={() => setTab('assignments')}>
          Delivery Queue ({deliveries.length})
        </Button>
        <Button variant={tab === 'partners' ? 'primary' : 'secondary'} onClick={() => setTab('partners')}>
          Delivery Partners ({partners.length})
        </Button>
      </div>

      {tab === 'assignments' ? (
        <DataTable data={deliveries} columns={deliveryCols} rowKey={(r) => r.assignmentId ?? r.id ?? Math.random()} loading={loading} searchPlaceholder="Search order #, shop, partner..." />
      ) : (
        <DataTable data={partners} columns={partnerCols} rowKey={(r) => r.id} loading={loading} searchPlaceholder="Search partner name or phone..." />
      )}

      <Modal
        open={Boolean(assignRow)}
        title={assignRow?.deliveryPartnerId ? 'Reassign Delivery Partner' : 'Assign Delivery Partner'}
        subtitle={assignRow?.sellerOrderNumber ?? assignRow?.orderNumber}
        onClose={() => setAssignRow(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setAssignRow(null)}>Cancel</Button>
            <Button onClick={() => void handleAssign()}>Save Assignment</Button>
          </>
        }
      >
        <FormField label="Select Delivery Partner" required>
          <DropdownSelect
            ariaLabel="Select Delivery Partner"
            value={selectedPartnerId}
            onValueChange={setSelectedPartnerId}
            options={[
              { label: 'Choose a partner...', value: '' },
              ...partners.map((partner) => ({
                label: `${partner.fullName} (${partner.isAvailable ? 'Online' : 'Offline'}) — ${partner.vehicleType}`,
                value: String(partner.id),
              })),
            ]}
          />
        </FormField>
      </Modal>
    </div>
  );
};

export default ManageDeliveries;
