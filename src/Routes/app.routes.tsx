import { createBrowserRouter, Navigate, type RouteObject } from 'react-router-dom';

// Guards (kaun andar aa sakta hai)
import { ProtectedRoute, RoleRoute } from '@/Core';

// Layouts (page ke charon taraf ka frame: navbar etc. -> andar <Outlet />)
import {
  AdminLayout,
  AuthLayout,
  DeliveryLayout,
  HomeLayout,
  ShopkeeperLayout,
  UsersLayout,
} from '@/Layouts';

// Pages -- har module apne index.ts se
import { LoginPage, RegisterPage, ForgotPasswordPage, ResetPasswordPage } from '@/Features/Auth';
import { HomePage, AboutPage, ContactPage, BecomeSellerPage } from '@/Features/Home';
import {
  ShopPage,
  ProductDetailPage,
  CartPage,
  WishlistPage,
  CheckoutPage,
  OrdersPage,
} from '@/Features/Shop';
import {
  AdminCommissions,
  AdminDashboard,
  ManageCategories,
  ManageCity,
  ManageCountry,
  ManageCoupons,
  ManageOrders,
  ManageProducts,
  ManageShopkeepers,
  ManageState,
  ManageUsers,
} from '@/Features/Admin';
import DeliveryDashboard from '@/Features/Delivery/DeliveryDashboard';
import { NearbyShopsPage } from '@/Features/Shop/Pages/NearbyShopsPage/NearbyShopsPage';
import { CompareProductsPage } from '@/Features/Shop/Pages/CompareProductsPage/CompareProductsPage';
import { SupportCenter } from '@/Features/Common/SupportCenter';
import { AdminPortalPage } from '@/Features/Admin/Dashboard/AdminPortalPage';
import { ManageDeliveries } from '@/Features/Admin/ManageDeliveries/ManageDeliveries';
import { ManageFinance } from '@/Features/Admin/ManageFinance/ManageFinance';
import { SellerPortalPage } from '@/Features/seller/dashboard/SellerPortalPage';
import { SellerInventory } from '@/Features/Shopkeeper/Inventory';
import { SellerEarningsAndReviews } from '@/Features/Shopkeeper/EarningsAndReviews';
import { SellerSupport } from '@/Features/Shopkeeper/SellerSupport';
import { DeliveryPortalPage } from '@/Features/Delivery/dashboard/DeliveryPortalPage';
import { DeliveryEarnings } from '@/Features/Delivery/DeliveryEarnings';
import { DeliveryHistory } from '@/Features/Delivery/DeliveryHistory';
import { DeliveryLocation } from '@/Features/Delivery/DeliveryLocation';
import { DeliverySupport } from '@/Features/Delivery/DeliverySupport';
import {
  ShopkeeperDashboard,
  ShopCoupons,
  ShopCustomers,
  ShopOrders,
  ShopProducts,
  ShopProfile,
} from '@/Features/Shopkeeper';
import { UserDashboard, UserPayments, UserProfile, UserSettings } from '@/Features/Users';
import { AdminPage, ForbiddenPage, NotFoundPage } from '@/Pages';

// ---------------------------------------------------------------- AUTH
const authRoutes: RouteObject[] = [
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  { path: '/forgot-password', element: <ForgotPasswordPage /> },
  { path: '/reset-password', element: <ResetPasswordPage /> },
];

// ---------------------------------------------------------------- HOME & QUICK-COMMERCE STOREFRONT
const homeRoutes: RouteObject[] = [
  { path: '/', element: <HomePage /> },
  { path: '/shop', element: <ShopPage /> },
  { path: '/shop/:category', element: <ShopPage /> },
  { path: '/product/:slug', element: <ProductDetailPage /> },
  { path: '/cart', element: <CartPage /> },
  { path: '/wishlist', element: <WishlistPage /> },
  { path: '/orders', element: <OrdersPage /> },
  { path: '/nearby-shops', element: <NearbyShopsPage /> },
  { path: '/compare', element: <CompareProductsPage /> },
  { path: '/support', element: <SupportCenter /> },
  { path: '/about', element: <AboutPage /> },
  { path: '/contact', element: <ContactPage /> },
  { path: '/become-seller', element: <BecomeSellerPage /> },
  {
    element: <ProtectedRoute />,
    children: [{ path: '/checkout', element: <CheckoutPage /> }],
  },
];

// ---------------------------------------------------------------- ADMIN  (/admin/...)
const adminRoutes: RouteObject[] = [
  { index: true, element: <AdminPage /> },
  { path: 'dashboard', element: <AdminDashboard /> },
  { path: 'portal', element: <AdminPortalPage /> },
  { path: 'support', element: <AdminPortalPage /> },
  { path: 'reports', element: <AdminPortalPage /> },
  { path: 'shops', element: <ManageShopkeepers /> },
  { path: 'deliveries', element: <ManageDeliveries /> },
  { path: 'finance', element: <ManageFinance /> },
  { path: 'returns', element: <ManageFinance /> },
  { path: 'commissions', element: <AdminCommissions /> },
  { path: 'country', element: <ManageCountry /> },
  { path: 'users', element: <ManageUsers /> },
  { path: 'shopkeepers', element: <ManageShopkeepers /> },
  { path: 'categories', element: <ManageCategories /> },
  { path: 'products', element: <ManageProducts /> },
  { path: 'orders', element: <ManageOrders /> },
  { path: 'coupons', element: <ManageCoupons /> },
  { path: 'state', element: <ManageState /> },
  { path: 'city', element: <ManageCity /> },
];

// ---------------------------------------------------------------- SHOPKEEPER  (/shopkeeper/...)
const shopkeeperRoutes: RouteObject[] = [
  { index: true, element: <Navigate to="/shopkeeper/dashboard" replace /> },
  { path: 'dashboard', element: <ShopkeeperDashboard /> },
  { path: 'portal', element: <SellerPortalPage /> },
  { path: 'profile', element: <ShopProfile /> },
  { path: 'products', element: <ShopProducts /> },
  { path: 'inventory', element: <SellerInventory /> },
  { path: 'orders', element: <ShopOrders /> },
  { path: 'customers', element: <ShopCustomers /> },
  { path: 'earnings', element: <SellerEarningsAndReviews /> },
  { path: 'reviews', element: <SellerEarningsAndReviews /> },
  { path: 'coupons', element: <ShopCoupons /> },
  { path: 'support', element: <SellerSupport /> },
];

// ---------------------------------------------------------------- USER  (/user/...)
const userRoutes: RouteObject[] = [
  { index: true, element: <Navigate to="/user/dashboard" replace /> },
  { path: 'dashboard', element: <UserDashboard /> },
  { path: 'orders', element: <OrdersPage /> },
  { path: 'payments', element: <UserPayments /> },
  { path: 'support', element: <SupportCenter /> },
  { path: 'profile', element: <UserProfile /> },
  { path: 'settings', element: <UserSettings /> },
];

// ---------------------------------------------------------------- ROUTER
export const router = createBrowserRouter([
  // 1) PUBLIC: Storefront + Auth
  { element: <HomeLayout />, children: homeRoutes },
  { element: <AuthLayout />, children: authRoutes },

  // 2) LOGGED-IN: Protected Panels
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <RoleRoute allowedRoles={['User', 'Customer']} />,
        children: [{ path: 'user', element: <UsersLayout />, children: userRoutes }],
      },
      {
        element: <RoleRoute allowedRoles={['Admin']} />,
        children: [{ path: 'admin', element: <AdminLayout />, children: adminRoutes }],
      },
      {
        element: <RoleRoute allowedRoles={['Shopkeeper']} />,
        children: [{ path: 'shopkeeper', element: <ShopkeeperLayout />, children: shopkeeperRoutes }],
      },
      {
        element: <RoleRoute allowedRoles={['DeliveryPartner', 'Admin']} />,
        children: [
          {
            path: 'delivery',
            element: <DeliveryLayout />,
            children: [
              { index: true, element: <Navigate to="/delivery/dashboard" replace /> },
              { path: 'dashboard', element: <DeliveryDashboard /> },
              { path: 'portal', element: <DeliveryPortalPage /> },
              { path: 'assignments', element: <DeliveryPortalPage /> },
              { path: 'earnings', element: <DeliveryEarnings /> },
              { path: 'history', element: <DeliveryHistory /> },
              { path: 'location', element: <DeliveryLocation /> },
              { path: 'settings', element: <UserSettings /> },
              { path: 'support', element: <DeliverySupport /> },
            ],
          },
        ],
      },
    ],
  },

  // 3) Error pages
  { path: '/forbidden', element: <ForbiddenPage /> },
  { path: '*', element: <NotFoundPage /> },
]);
