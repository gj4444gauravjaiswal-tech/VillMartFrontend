import {
  BarChart3,
  Building2,
  Globe,
  HeadphonesIcon,
  Layers,
  LayoutDashboard,
  Map,
  PackageCheck,
  Percent,
  ShoppingBag,
  Store,
  Tag,
  Truck,
  Users,
  Wallet,
} from 'lucide-react';
import { PanelShell } from '../PanelShell';

const icon = 'w-5 h-5';
const NAV = [
  { to: '/admin/dashboard', label: 'Dashboard', short: 'Home', icon: <LayoutDashboard className={icon} /> },
  { to: '/admin/users', label: 'Users', short: 'Users', icon: <Users className={icon} /> },
  { to: '/admin/shopkeepers', label: 'Sellers & KYC', short: 'Shops', icon: <Store className={icon} /> },
  { to: '/admin/categories', label: 'Categories', icon: <Layers className={icon} /> },
  { to: '/admin/products', label: 'Products', icon: <ShoppingBag className={icon} /> },
  { to: '/admin/orders', label: 'Orders', short: 'Orders', icon: <PackageCheck className={icon} /> },
  { to: '/admin/deliveries', label: 'Deliveries', icon: <Truck className={icon} /> },
  { to: '/admin/finance', label: 'Finance & Settings', icon: <Wallet className={icon} /> },
  { to: '/admin/commissions', label: 'Commissions', icon: <Percent className={icon} /> },
  { to: '/admin/coupons', label: 'Coupons & Offers', icon: <Tag className={icon} /> },
  { to: '/admin/portal', label: 'Support & Reports', icon: <HeadphonesIcon className={icon} /> },
  { to: '/admin/country', label: 'Countries', icon: <Globe className={icon} /> },
  { to: '/admin/state', label: 'States', icon: <Map className={icon} /> },
  { to: '/admin/city', label: 'Cities', icon: <Building2 className={icon} /> },
  { to: '/admin/reports', label: 'Sales Reports', icon: <BarChart3 className={icon} /> },
];

export function AdminLayout() {
  return (
    <PanelShell
      className="eco-admin-layout"
      consoleName="Admin Console"
      navTitle="Platform Control"
      groups={NAV}
      mobile={[NAV[0], NAV[2], NAV[5], NAV[7]]}
      fallbackName="Admin"
      badge="Admin"
    />
  );
}

export default AdminLayout;
