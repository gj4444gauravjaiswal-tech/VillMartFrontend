import {
  Building2, Globe, Layers, LayoutDashboard, Map, PackageCheck, Percent, ShoppingBag, Store, Tag, Users,
} from 'lucide-react';
import { PanelShell } from '../PanelShell';

const icon = 'w-5 h-5';
const NAV = [
  { to: '/admin/dashboard', label: 'Dashboard', short: 'Home', icon: <LayoutDashboard className={icon} /> },
  { to: '/admin/commissions', label: 'Commissions', short: 'Earn', icon: <Percent className={icon} /> },
  { to: '/admin/users', label: 'Manage Users', short: 'Users', icon: <Users className={icon} /> },
  { to: '/admin/shopkeepers', label: 'Shopkeepers', short: 'Shops', icon: <Store className={icon} /> },
  { to: '/admin/categories', label: 'Categories & Sections', icon: <Layers className={icon} /> },
  { to: '/admin/products', label: 'All Products', icon: <ShoppingBag className={icon} /> },
  { to: '/admin/orders', label: 'All Orders', short: 'Orders', icon: <PackageCheck className={icon} /> },
  { to: '/admin/coupons', label: 'Coupons & Offers', icon: <Tag className={icon} /> },
  { to: '/admin/country', label: 'Countries', icon: <Globe className={icon} /> },
  { to: '/admin/state', label: 'States', icon: <Map className={icon} /> },
  { to: '/admin/city', label: 'Cities', icon: <Building2 className={icon} /> },
];

export function AdminLayout() {
  return (
    <PanelShell
      className="eco-admin-layout"
      consoleName="Admin Console"
      navTitle="Platform Control"
      groups={NAV}
      mobile={[NAV[0], NAV[1], NAV[3], NAV[6]]}
      fallbackName="Admin"
      badge="Admin"
    />
  );
}

export default AdminLayout;
