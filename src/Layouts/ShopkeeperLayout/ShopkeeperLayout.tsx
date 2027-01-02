import {
  Boxes,
  Building2,
  ClipboardList,
  HeadphonesIcon,
  IndianRupee,
  LayoutDashboard,
  Package,
  ShoppingBag,
  Star,
  Tag,
  Users,
} from 'lucide-react';
import { useAuth } from '@/Core/Context/useAuth';
import { Alert } from '@/Shared/Components/Alert';
import { PanelShell } from '../PanelShell';

const icon = 'w-5 h-5';
const NAV = [
  { to: '/shopkeeper/dashboard', label: 'Dashboard', short: 'Home', icon: <LayoutDashboard className={icon} /> },
  { to: '/shopkeeper/profile', label: 'My Shop & KYC', short: 'Shop', icon: <Building2 className={icon} /> },
  { to: '/shopkeeper/products', label: 'Products', short: 'Products', icon: <ShoppingBag className={icon} /> },
  { to: '/shopkeeper/inventory', label: 'Inventory', short: 'Stock', icon: <Boxes className={icon} /> },
  { to: '/shopkeeper/portal', label: 'Sub-Orders', short: 'Orders', icon: <ClipboardList className={icon} /> },
  { to: '/shopkeeper/orders', label: 'Order History', icon: <Package className={icon} /> },
  { to: '/shopkeeper/coupons', label: 'Offers & Coupons', icon: <Tag className={icon} /> },
  { to: '/shopkeeper/earnings', label: 'Earnings & Settlements', icon: <IndianRupee className={icon} /> },
  { to: '/shopkeeper/reviews', label: 'Reviews & Ratings', icon: <Star className={icon} /> },
  { to: '/shopkeeper/customers', label: 'Customers', icon: <Users className={icon} /> },
  { to: '/shopkeeper/support', label: 'Help & Support', icon: <HeadphonesIcon className={icon} /> },
];

export function ShopkeeperLayout() {
  const { user } = useAuth();
  const status = user?.shopkeeperApprovalStatus;

  return (
    <PanelShell
      className="eco-shopkeeper-layout"
      consoleName="Seller Panel"
      navTitle="Shop Management"
      groups={NAV}
      mobile={[NAV[0], NAV[2], NAV[4], NAV[3]]}
      fallbackName="Shopkeeper"
      badge={status || 'Seller'}
      banner={
        status && status !== 'Approved' ? (
          <Alert variant="warning" title={`Store status: ${status}`}>
            Complete your company and KYC details. Selling starts once an admin approves your store.
          </Alert>
        ) : null
      }
    />
  );
}

export default ShopkeeperLayout;
