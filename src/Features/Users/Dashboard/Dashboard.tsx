import React from 'react';
import { Link } from 'react-router-dom';
import { Bell, Heart, MapPin, Package, ShoppingBag } from 'lucide-react';
import { useAuth } from '@/Core/Context/useAuth';
import { useStore } from '@/Core/Context/StoreContext';
import { useNotifications } from '@/Core/Context/NotificationContext';
import { Card, Empty, HeroBanner, HeroLink, StatCard, StatusPill, money, shortDate } from '@/Shared/Components/Panel';
import './Dashboard.scss';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const { orders, wishlist, addresses, cartSummary, selectedHub } = useStore();
  const { unreadCount, channels, setDrawerOpen } = useNotifications();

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
        <StatCard label="Total orders" value={orders.length} to="/user/orders" icon={<Package className="w-5 h-5" />} />
        <StatCard label="Basket items" value={cartSummary.itemCount} tone="emerald" to="/cart" icon={<ShoppingBag className="w-5 h-5" />} />
        <StatCard label="Wishlist" value={wishlist.length} tone="rose" to="/wishlist" icon={<Heart className="w-5 h-5" />} />
        <StatCard label="Saved addresses" value={addresses.length} tone="sky" to="/user/profile" icon={<MapPin className="w-5 h-5" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2" title="Recent orders" actions={<Link to="/user/orders" className="text-xs font-bold text-lime-700 hover:underline">Track all →</Link>}>
          {orders.length === 0 ? (
            <Empty title="No orders yet" hint="Your first delivery is a few taps away." action={<Link to="/shop" className="text-sm font-bold text-lime-700">Start shopping →</Link>} />
          ) : (
            <ul className="divide-y divide-slate-100">
              {orders.slice(0, 4).map((o) => (
                <li key={o.id} className="py-3 flex items-center gap-3">
                  {o.items[0] && <img src={o.items[0].img} alt="" className="w-12 h-12 rounded-xl object-cover shrink-0" />}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-extrabold text-slate-900">{o.id}</p>
                    <p className="text-xs text-slate-500 truncate">
                      {shortDate(o.createdAt)} • {o.items.map((i) => i.title).join(', ')}
                    </p>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="text-sm font-extrabold">{money(o.total)}</p>
                    <StatusPill status={o.status} />
                  </div>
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
